from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.database.connection import get_db
from app.models.entities import Cliente, Perro, SolicitudAdopcion, Usuario
from app.schemas.admin import (
    AdoptionCreateRequest,
    AdoptionOut,
    AdoptionUpdateRequest,
    StatusToggleRequest,
)
from app.services.security import require_permission

router = APIRouter(prefix="/api/adopciones", tags=["Solicitudes de Adopción"])


def _serialize_adoption(solicitud: SolicitudAdopcion) -> AdoptionOut:
    cliente = solicitud.cliente
    usuario = cliente.usuario if cliente else None
    perro = solicitud.perro
    return AdoptionOut(
        id=solicitud.id,
        cliente_id=solicitud.cliente_id,
        cliente_nombre=(
            f"{cliente.nombre} {cliente.apellido}".strip() if cliente else "Cliente"
        ),
        cliente_email=usuario.email if usuario else "",
        perro_id=solicitud.perro_id,
        perro_nombre=perro.nombre if perro else "Perro",
        motivo=solicitud.motivo,
        estado=solicitud.estado,
        activo=solicitud.activo,
        fecha_solicitud=solicitud.fecha_solicitud,
    )


@router.get("", response_model=list[AdoptionOut])
def list_adoptions(
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(require_permission("adopciones:leer")),
):
    query = db.query(SolicitudAdopcion).options(
        joinedload(SolicitudAdopcion.cliente).joinedload(Cliente.usuario),
        joinedload(SolicitudAdopcion.perro),
    )

    if current_user.rol and current_user.rol.nombre == "Cliente":
        if not current_user.cliente:
            return []
        query = query.filter(SolicitudAdopcion.cliente_id == current_user.cliente.id)

    solicitudes = query.order_by(SolicitudAdopcion.id.desc()).all()
    return [_serialize_adoption(s) for s in solicitudes]


@router.post("", response_model=AdoptionOut, status_code=status.HTTP_201_CREATED)
def create_adoption(
    payload: AdoptionCreateRequest,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(require_permission("adopciones:gestionar")),
):
    is_client = current_user.rol and current_user.rol.nombre == "Cliente"
    cliente_id = (
        current_user.cliente.id
        if is_client and current_user.cliente
        else payload.cliente_id or (current_user.cliente.id if current_user.cliente else None)
    )

    if not cliente_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Debes indicar un cliente válido para registrar la solicitud.",
        )

    perro = db.query(Perro).filter(Perro.id == payload.perro_id, Perro.activo.is_(True)).first()
    if not perro:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="El perro seleccionado no existe o está inactivo.",
        )

    nueva = SolicitudAdopcion(
        cliente_id=cliente_id,
        perro_id=payload.perro_id,
        motivo=payload.motivo.strip(),
        estado="Pendiente",
        activo=True,
    )
    db.add(nueva)
    db.commit()

    solicitud = (
        db.query(SolicitudAdopcion)
        .options(
            joinedload(SolicitudAdopcion.cliente).joinedload(Cliente.usuario),
            joinedload(SolicitudAdopcion.perro),
        )
        .filter(SolicitudAdopcion.id == nueva.id)
        .first()
    )
    return _serialize_adoption(solicitud)


@router.put("/{adoption_id}", response_model=AdoptionOut)
def update_adoption(
    adoption_id: int,
    payload: AdoptionUpdateRequest,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(require_permission("adopciones:gestionar")),
):
    if current_user.rol and current_user.rol.nombre == "Cliente":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo el personal autorizado puede aprobar o cambiar el estado de solicitudes.",
        )

    solicitud = (
        db.query(SolicitudAdopcion)
        .options(
            joinedload(SolicitudAdopcion.cliente).joinedload(Cliente.usuario),
            joinedload(SolicitudAdopcion.perro),
        )
        .filter(SolicitudAdopcion.id == adoption_id)
        .first()
    )
    if not solicitud:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Solicitud de adopción no encontrada.",
        )

    solicitud.estado = payload.estado
    if payload.motivo:
        solicitud.motivo = payload.motivo.strip()
    solicitud.activo = payload.activo

    if payload.estado == "Aprobada" and solicitud.perro:
        solicitud.perro.estado_adopcion = "Adoptado"
    elif payload.estado == "En revisión" and solicitud.perro:
        solicitud.perro.estado_adopcion = "En proceso"
    elif payload.estado == "Rechazada" and solicitud.perro:
        solicitud.perro.estado_adopcion = "Disponible"

    db.commit()
    db.refresh(solicitud)
    return _serialize_adoption(solicitud)


@router.patch("/{adoption_id}/status", response_model=AdoptionOut)
def toggle_adoption_status(
    adoption_id: int,
    payload: StatusToggleRequest,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(require_permission("adopciones:gestionar")),
):
    if current_user.rol and current_user.rol.nombre == "Cliente":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes autorización para cambiar el estado del registro.",
        )

    solicitud = (
        db.query(SolicitudAdopcion)
        .options(
            joinedload(SolicitudAdopcion.cliente).joinedload(Cliente.usuario),
            joinedload(SolicitudAdopcion.perro),
        )
        .filter(SolicitudAdopcion.id == adoption_id)
        .first()
    )
    if not solicitud:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Solicitud de adopción no encontrada.",
        )

    solicitud.activo = payload.activo
    db.commit()
    db.refresh(solicitud)
    return _serialize_adoption(solicitud)


@router.delete("/{adoption_id}")
def delete_adoption(
    adoption_id: int,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(require_permission("adopciones:gestionar")),
):
    solicitud = (
        db.query(SolicitudAdopcion)
        .filter(SolicitudAdopcion.id == adoption_id)
        .first()
    )
    if not solicitud:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Solicitud de adopción no encontrada.",
        )

    if current_user.rol and current_user.rol.nombre == "Cliente":
        if not current_user.cliente or solicitud.cliente_id != current_user.cliente.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Solo puedes cancelar tus propias solicitudes.",
            )

    db.delete(solicitud)
    db.commit()
    return {"message": "Solicitud de adopción eliminada correctamente."}
