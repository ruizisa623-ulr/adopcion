import base64
import re
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.entities import Perro, Usuario
from app.schemas.admin import (
    DogCreateRequest,
    DogImageUploadRequest,
    DogOut,
    DogUpdateRequest,
    StatusToggleRequest,
)
from app.services.security import (
    get_current_user,
    get_user_permissions,
    require_permission,
)

router = APIRouter(prefix="/api/perros", tags=["Perros en Adopción"])

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads" / "dogs"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
DATA_URL_PATTERN = re.compile(
    r"^data:image/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$"
)
MAX_IMAGE_BYTES = 5 * 1024 * 1024  # 5 MB


@router.get("", response_model=list[DogOut])
def list_dogs(
    only_active: bool = False,
    db: Session = Depends(get_db),
):
    query = db.query(Perro)
    if only_active:
        query = query.filter(Perro.activo.is_(True))
    return query.order_by(Perro.id.asc()).all()


@router.post("/upload-imagen", status_code=status.HTTP_201_CREATED)
def upload_dog_image(
    payload: DogImageUploadRequest,
    current_user: Usuario = Depends(get_current_user),
):
    perms = get_user_permissions(current_user)
    if "perros:crear" not in perms and "perros:editar" not in perms:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permisos para subir imágenes de perros.",
        )

    match = DATA_URL_PATTERN.match(payload.data_url.strip())
    if not match:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Formato de imagen no válido. Usa PNG, JPG o WEBP.",
        )

    ext, b64_data = match.groups()
    ext = "jpg" if ext == "jpeg" else ext

    try:
        raw_bytes = base64.b64decode(b64_data, validate=True)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se pudo decodificar la imagen.",
        )

    if len(raw_bytes) > MAX_IMAGE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La imagen supera el tamaño máximo permitido de 5 MB.",
        )

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    saved_name = f"{uuid.uuid4().hex}.{ext}"
    (UPLOAD_DIR / saved_name).write_bytes(raw_bytes)

    return {"imagen_url": f"/uploads/dogs/{saved_name}"}


@router.post("", response_model=DogOut, status_code=status.HTTP_201_CREATED)
def create_dog(
    payload: DogCreateRequest,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("perros:crear")),
):
    perro = Perro(**payload.model_dump())
    db.add(perro)
    db.commit()
    db.refresh(perro)
    return perro


@router.put("/{dog_id}", response_model=DogOut)
def update_dog(
    dog_id: int,
    payload: DogUpdateRequest,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("perros:editar")),
):
    perro = db.query(Perro).filter(Perro.id == dog_id).first()
    if not perro:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Perro no encontrado."
        )

    for key, value in payload.model_dump().items():
        setattr(perro, key, value)

    db.commit()
    db.refresh(perro)
    return perro


@router.patch("/{dog_id}/status", response_model=DogOut)
def toggle_dog_status(
    dog_id: int,
    payload: StatusToggleRequest,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("perros:editar")),
):
    perro = db.query(Perro).filter(Perro.id == dog_id).first()
    if not perro:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Perro no encontrado."
        )

    perro.activo = payload.activo
    db.commit()
    db.refresh(perro)
    return perro


@router.delete("/{dog_id}")
def delete_dog(
    dog_id: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("perros:eliminar")),
):
    perro = db.query(Perro).filter(Perro.id == dog_id).first()
    if not perro:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Perro no encontrado."
        )

    try:
        db.delete(perro)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="No se puede eliminar porque tiene solicitudes de adopción asociadas. Puedes desactivarlo.",
        )

    return {"message": "Registro eliminado correctamente."}
