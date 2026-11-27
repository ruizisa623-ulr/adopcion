import os
import secrets
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from dotenv import load_dotenv
from fastapi import Depends, HTTPException, status

load_dotenv()
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session, joinedload

from app.database.connection import get_db
from app.models.entities import Rol, RolPermiso, Usuario

ALGORITHM = "HS256"
DEFAULT_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))

# Usa SECRET_KEY del entorno; si no existe, genera una clave efímera por ejecución
# para evitar almacenar secretos fijos en el código fuente.
SECRET_KEY = os.getenv("SECRET_KEY") or secrets.token_urlsafe(32)

bearer_scheme = HTTPBearer(auto_error=False)


def hash_password(password: str) -> str:
    """Genera un hash seguro usando bcrypt."""
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain_password: str, password_hash: str) -> bool:
    """Verifica una contraseña plana contra su hash almacenado."""
    try:
        return bcrypt.checkpw(
            plain_password.encode("utf-8"), password_hash.encode("utf-8")
        )
    except ValueError:
        return False


def create_access_token(data: dict, expires_minutes: int = DEFAULT_EXPIRE_MINUTES) -> str:
    """Genera un token JWT firmado con expiración."""
    payload = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=expires_minutes)
    payload.update({"exp": expire})
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def get_user_permissions(usuario: Usuario) -> list[str]:
    """Obtiene los códigos de permisos activos asociados al rol del usuario."""
    if not usuario.rol or not usuario.rol.activo:
        return []
    return [
        rp.permiso.codigo
        for rp in usuario.rol.permisos
        if rp.activo and rp.permiso and rp.permiso.activo
    ]


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> Usuario:
    """Valida el token Bearer y retorna el usuario activo autenticado."""
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Debes iniciar sesión para acceder a este recurso.",
        )

    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = int(payload.get("sub"))
    except (jwt.PyJWTError, TypeError, ValueError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sesión inválida o expirada. Inicia sesión nuevamente.",
        )

    usuario = (
        db.query(Usuario)
        .options(
            joinedload(Usuario.cliente),
            joinedload(Usuario.rol)
            .joinedload(Rol.permisos)
            .joinedload(RolPermiso.permiso),
        )
        .filter(Usuario.id == user_id)
        .first()
    )

    if not usuario or not usuario.activo:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario inactivo o no encontrado.",
        )

    return usuario


def require_permission(permission_code: str):
    """Dependencia para restringir endpoints según los permisos del rol."""

    def dependency(current_user: Usuario = Depends(get_current_user)) -> Usuario:
        permissions = get_user_permissions(current_user)
        if permission_code not in permissions:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tienes permisos suficientes para realizar esta acción.",
            )
        return current_user

    return dependency
