from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.database.connection import get_db
from app.models.entities import Cliente, Rol, Usuario
from app.schemas.admin import (
    StatusToggleRequest,
    UserCreateRequest,
    UserOut,
    UserUpdateRequest,
)
from app.services.security import hash_password, require_permission

router = APIRouter(prefix="/api/users", tags=["Usuarios"])


def _serialize_user(usuario: Usuario) -> UserOut:
    cliente = usuario.cliente
    return UserOut(
        id=usuario.id,
        email=usuario.email,
        rol_id=usuario.rol_id,
        rol_nombre=usuario.rol.nombre if usuario.rol else "Sin rol",
        nombre=cliente.nombre if cliente else "",
        apellido=cliente.apellido if cliente else "",
        tipo_documento=cliente.tipo_documento if cliente else "CC",
        numero_documento=cliente.numero_documento if cliente else "",
        direccion=cliente.direccion if cliente else "",
        telefono=cliente.telefono if cliente else "",
        activo=usuario.activo,
        creado_en=usuario.creado_en,
    )


@router.get("", response_model=list[UserOut])
def list_users(
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("usuarios:leer")),
):
    usuarios = (
        db.query(Usuario)
        .options(joinedload(Usuario.cliente), joinedload(Usuario.rol))
        .order_by(Usuario.id.desc())
        .all()
    )
    return [_serialize_user(u) for u in usuarios]


@router.post("", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_user(
    payload: UserCreateRequest,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("usuarios:crear")),
):
    normalized_email = payload.email.strip().lower()
    if db.query(Usuario).filter(Usuario.email == normalized_email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe un usuario con ese correo electrónico.",
        )

    if (
        db.query(Cliente)
        .filter(Cliente.numero_documento == payload.numero_documento.strip())
        .first()
    ):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe un usuario con ese número de documento.",
        )

    rol = db.query(Rol).filter(Rol.id == payload.rol_id).first()
    if not rol:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El rol seleccionado no existe.",
        )

    nuevo_usuario = Usuario(
        email=normalized_email,
        password_hash=hash_password(payload.password),
        rol_id=payload.rol_id,
        activo=payload.activo,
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
        acepta_datos=True,
        activo=payload.activo,
    )
    db.add(nuevo_cliente)
    db.commit()

    usuario = (
        db.query(Usuario)
        .options(joinedload(Usuario.cliente), joinedload(Usuario.rol))
        .filter(Usuario.id == nuevo_usuario.id)
        .first()
    )
    return _serialize_user(usuario)


@router.put("/{user_id}", response_model=UserOut)
def update_user(
    user_id: int,
    payload: UserUpdateRequest,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("usuarios:editar")),
):
    usuario = (
        db.query(Usuario)
        .options(joinedload(Usuario.cliente), joinedload(Usuario.rol))
        .filter(Usuario.id == user_id)
        .first()
    )
    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Usuario no encontrado."
        )

    normalized_email = payload.email.strip().lower()
    dup_email = (
        db.query(Usuario)
        .filter(Usuario.email == normalized_email, Usuario.id != user_id)
        .first()
    )
    if dup_email:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Otro usuario ya usa ese correo electrónico.",
        )

    dup_doc = (
        db.query(Cliente)
        .filter(
            Cliente.numero_documento == payload.numero_documento.strip(),
            Cliente.usuario_id != user_id,
        )
        .first()
    )
    if dup_doc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Otro usuario ya usa ese número de documento.",
        )

    if not db.query(Rol).filter(Rol.id == payload.rol_id).first():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="El rol no existe."
        )

    usuario.email = normalized_email
    usuario.rol_id = payload.rol_id
    usuario.activo = payload.activo
    if payload.password:
        usuario.password_hash = hash_password(payload.password)

    if usuario.cliente:
        usuario.cliente.nombre = payload.nombre.strip()
        usuario.cliente.apellido = payload.apellido.strip()
        usuario.cliente.tipo_documento = payload.tipo_documento
        usuario.cliente.numero_documento = payload.numero_documento.strip()
        usuario.cliente.direccion = payload.direccion.strip()
        usuario.cliente.telefono = payload.telefono.strip()
        usuario.cliente.activo = payload.activo

    db.commit()
    db.refresh(usuario)
    return _serialize_user(usuario)


@router.patch("/{user_id}/status", response_model=UserOut)
def toggle_user_status(
    user_id: int,
    payload: StatusToggleRequest,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(require_permission("usuarios:editar")),
):
    if current_user.id == user_id and not payload.activo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes desactivar tu propio usuario en sesión.",
        )

    usuario = (
        db.query(Usuario)
        .options(joinedload(Usuario.cliente), joinedload(Usuario.rol))
        .filter(Usuario.id == user_id)
        .first()
    )
    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Usuario no encontrado."
        )

    usuario.activo = payload.activo
    if usuario.cliente:
        usuario.cliente.activo = payload.activo
    db.commit()
    db.refresh(usuario)
    return _serialize_user(usuario)


@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(require_permission("usuarios:eliminar")),
):
    if current_user.id == user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes eliminar tu propio usuario en sesión.",
        )

    usuario = db.query(Usuario).filter(Usuario.id == user_id).first()
    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Usuario no encontrado."
        )

    try:
        db.delete(usuario)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="No se puede eliminar porque tiene solicitudes de adopción asociadas. Puedes desactivarlo.",
        )

    return {"message": "Usuario eliminado correctamente."}
