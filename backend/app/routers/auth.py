import secrets
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.database.connection import get_db
from app.models.entities import (
    Cliente,
    RecuperacionContrasena,
    Rol,
    RolPermiso,
    Usuario,
)
from app.schemas.auth import (
    AuthResponse,
    BootstrapAdminRequest,
    LoginRequest,
    RecoverPasswordRequest,
    RegisterClientRequest,
    ResetPasswordRequest,
    UserSessionOut,
)
from app.services.security import (
    DEFAULT_EXPIRE_MINUTES,
    create_access_token,
    get_current_user,
    get_user_permissions,
    hash_password,
    verify_password,
)

router = APIRouter(prefix="/api/auth", tags=["Autenticación"])


def _build_session_user(usuario: Usuario) -> UserSessionOut:
    nombre = usuario.cliente.nombre if usuario.cliente else "Usuario"
    apellido = usuario.cliente.apellido if usuario.cliente else ""
    return UserSessionOut(
        id=usuario.id,
        email=usuario.email,
        nombre=nombre,
        apellido=apellido,
        rol=usuario.rol.nombre if usuario.rol else "Cliente",
        permisos=get_user_permissions(usuario),
        activo=usuario.activo,
    )


def _create_user_with_role(
    db: Session,
    payload: RegisterClientRequest,
    role_name: str,
) -> Usuario:
    normalized_email = payload.email.strip().lower()
    existing_email = db.query(Usuario).filter(Usuario.email == normalized_email).first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe una cuenta registrada con este correo electrónico.",
        )

    existing_doc = (
        db.query(Cliente)
        .filter(Cliente.numero_documento == payload.numero_documento.strip())
        .first()
    )
    if existing_doc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe un usuario registrado con este número de documento.",
        )

    rol = db.query(Rol).filter(Rol.nombre == role_name, Rol.activo.is_(True)).first()
    if not rol:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"El rol '{role_name}' no está configurado en la base de datos.",
        )

    nuevo_usuario = Usuario(
        email=normalized_email,
        password_hash=hash_password(payload.password),
        rol_id=rol.id,
        activo=True,
    )
    db.add(nuevo_usuario)
    db.flush()

    nuevo_cliente = Cliente(
        usuario_id=nuevo_usuario.id,
        nombre=payload.nombre.strip(),
        apellido=payload.apellido.strip(),
        tipo_documento=payload.tipo_documento,
        numero_documento=payload.numero_documento.strip(),
        direccion=payload.direccion.strip(),
        telefono=payload.telefono.strip(),
        acepta_datos=payload.acepta_datos,
        activo=True,
    )
    db.add(nuevo_cliente)
    db.commit()
    db.refresh(nuevo_usuario)
    return nuevo_usuario


@router.get("/bootstrap-status")
def check_bootstrap_status(db: Session = Depends(get_db)):
    """Indica si ya existe al menos un Administrador en el sistema."""
    admin_exists = (
        db.query(Usuario)
        .join(Rol, Usuario.rol_id == Rol.id)
        .filter(Rol.nombre == "Administrador")
        .first()
        is not None
    )
    return {"admin_exists": admin_exists}


@router.post("/bootstrap-admin", status_code=status.HTTP_201_CREATED)
def bootstrap_first_admin(
    payload: BootstrapAdminRequest, db: Session = Depends(get_db)
):
    """Crea el primer Administrador únicamente cuando aún no existe ninguno."""
    admin_exists = (
        db.query(Usuario)
        .join(Rol, Usuario.rol_id == Rol.id)
        .filter(Rol.nombre == "Administrador")
        .first()
        is not None
    )
    if admin_exists:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Ya existe un Administrador registrado. Inicia sesión con una cuenta administrativa.",
        )

    admin_user = _create_user_with_role(db, payload, "Administrador")
    return {
        "message": "Primer Administrador creado correctamente. Ya puedes iniciar sesión.",
        "email": admin_user.email,
    }


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_client(payload: RegisterClientRequest, db: Session = Depends(get_db)):
    """Registra un nuevo cliente con rol Cliente y contraseña cifrada."""
    usuario = _create_user_with_role(db, payload, "Cliente")
    return {
        "message": "Cuenta creada correctamente. Ya puedes iniciar sesión.",
        "user_id": usuario.id,
        "email": usuario.email,
    }


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    """Autentica al usuario, verifica estado activo y retorna JWT + permisos."""
    normalized_email = payload.email.strip().lower()
    usuario = (
        db.query(Usuario)
        .options(
            joinedload(Usuario.cliente),
            joinedload(Usuario.rol)
            .joinedload(Rol.permisos)
            .joinedload(RolPermiso.permiso),
        )
        .filter(Usuario.email == normalized_email)
        .first()
    )

    if not usuario or not verify_password(payload.password, usuario.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Correo electrónico o contraseña incorrectos.",
        )

    if not usuario.activo or not usuario.rol or not usuario.rol.activo:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Tu cuenta o rol se encuentra inactivo. Contacta al administrador.",
        )

    expire_minutes = 60 * 24 * 7 if payload.remember_me else DEFAULT_EXPIRE_MINUTES
    token = create_access_token(
        data={"sub": str(usuario.id), "rol": usuario.rol.nombre},
        expires_minutes=expire_minutes,
    )

    return AuthResponse(access_token=token, user=_build_session_user(usuario))


@router.get("/me", response_model=UserSessionOut)
def get_me(current_user: Usuario = Depends(get_current_user)):
    """Retorna la información y permisos del usuario autenticado."""
    return _build_session_user(current_user)


@router.post("/recover-password")
def recover_password(
    payload: RecoverPasswordRequest, db: Session = Depends(get_db)
):
    """Genera un token temporal de recuperación de contraseña."""
    normalized_email = payload.email.strip().lower()
    usuario = db.query(Usuario).filter(Usuario.email == normalized_email).first()

    if usuario and usuario.activo:
        token = secrets.token_urlsafe(32)
        registro = RecuperacionContrasena(
            usuario_id=usuario.id,
            token=token,
            expira_en=datetime.utcnow() + timedelta(minutes=30),
            usado=False,
        )
        db.add(registro)
        db.commit()

    return {
        "message": (
            "Si el correo está registrado y activo, hemos generado las instrucciones "
            "para restablecer tu contraseña."
        )
    }


@router.post("/reset-password")
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    """Restablece la contraseña usando un token válido y vigente."""
    registro = (
        db.query(RecuperacionContrasena)
        .filter(
            RecuperacionContrasena.token == payload.token,
            RecuperacionContrasena.usado.is_(False),
        )
        .first()
    )

    if not registro or registro.expira_en < datetime.utcnow():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El enlace o token de recuperación es inválido o ha expirado.",
        )

    usuario = db.query(Usuario).filter(Usuario.id == registro.usuario_id).first()
    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado.",
        )

    usuario.password_hash = hash_password(payload.new_password)
    registro.usado = True
    db.commit()

    return {"message": "Contraseña actualizada correctamente."}
