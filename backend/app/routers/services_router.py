from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.entities import Servicio, Usuario
from app.schemas.admin import (
    ServiceCreateRequest,
    ServiceOut,
    ServiceUpdateRequest,
    StatusToggleRequest,
)
from app.services.security import require_permission

router = APIRouter(prefix="/api/servicios", tags=["Servicios"])


@router.get("", response_model=list[ServiceOut])
def list_services(db: Session = Depends(get_db)):
    return db.query(Servicio).order_by(Servicio.id.desc()).all()


@router.post("", response_model=ServiceOut, status_code=status.HTTP_201_CREATED)
def create_service(
    payload: ServiceCreateRequest,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("servicios:gestionar")),
):
    nombre = payload.nombre.strip()
    if db.query(Servicio).filter(Servicio.nombre.ilike(nombre)).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe un servicio con ese nombre.",
        )

    servicio = Servicio(
        nombre=nombre,
        descripcion=payload.descripcion.strip(),
        duracion_estimada=payload.duracion_estimada,
        activo=payload.activo,
    )
    db.add(servicio)
    db.commit()
    db.refresh(servicio)
    return servicio


@router.put("/{service_id}", response_model=ServiceOut)
def update_service(
    service_id: int,
    payload: ServiceUpdateRequest,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("servicios:gestionar")),
):
    servicio = db.query(Servicio).filter(Servicio.id == service_id).first()
    if not servicio:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Servicio no encontrado."
        )

    nombre = payload.nombre.strip()
    dup = (
        db.query(Servicio)
        .filter(Servicio.nombre.ilike(nombre), Servicio.id != service_id)
        .first()
    )
    if dup:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe otro servicio con ese nombre.",
        )

    servicio.nombre = nombre
    servicio.descripcion = payload.descripcion.strip()
    servicio.duracion_estimada = payload.duracion_estimada
    servicio.activo = payload.activo
    db.commit()
    db.refresh(servicio)
    return servicio


@router.patch("/{service_id}/status", response_model=ServiceOut)
def toggle_service_status(
    service_id: int,
    payload: StatusToggleRequest,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("servicios:gestionar")),
):
    servicio = db.query(Servicio).filter(Servicio.id == service_id).first()
    if not servicio:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Servicio no encontrado."
        )

    servicio.activo = payload.activo
    db.commit()
    db.refresh(servicio)
    return servicio


@router.delete("/{service_id}")
def delete_service(
    service_id: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("servicios:gestionar")),
):
    servicio = db.query(Servicio).filter(Servicio.id == service_id).first()
    if not servicio:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Servicio no encontrado."
        )

    db.delete(servicio)
    db.commit()
    return {"message": "Servicio eliminado correctamente."}
