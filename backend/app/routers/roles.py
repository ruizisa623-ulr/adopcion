from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.database.connection import get_db
from app.models.entities import Permiso, Rol, RolPermiso, Usuario
from app.schemas.admin import (
    PermisoOut,
    RoleCreateRequest,
    RoleOut,
    RoleUpdateRequest,
    StatusToggleRequest,
)
from app.services.security import get_current_user, require_permission

router = APIRouter(prefix="/api/roles", tags=["Roles y Permisos"])


def _serialize_role(rol: Rol) -> RoleOut:
    permisos = [
        PermisoOut.model_validate(rp.permiso)
        for rp in rol.permisos
        if rp.activo and rp.permiso
    ]
    return RoleOut(
        id=rol.id,
        nombre=rol.nombre,
        descripcion=rol.descripcion,
        activo=rol.activo,
        permisos=permisos,
    )


@router.get("/permisos", response_model=list[PermisoOut])
def list_permissions(
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("roles:gestionar")),
):
    return db.query(Permiso).order_by(Permiso.id.asc()).all()


@router.get("", response_model=list[RoleOut])
def list_roles(
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
):
    roles = (
        db.query(Rol)
        .options(joinedload(Rol.permisos).joinedload(RolPermiso.permiso))
        .order_by(Rol.id.asc())
        .all()
    )
    return [_serialize_role(r) for r in roles]


@router.post("", response_model=RoleOut, status_code=status.HTTP_201_CREATED)
def create_role(
    payload: RoleCreateRequest,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("roles:gestionar")),
):
    nombre = payload.nombre.strip()
    if db.query(Rol).filter(Rol.nombre.ilike(nombre)).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe un rol con ese nombre.",
        )

    nuevo_rol = Rol(
        nombre=nombre,
        descripcion=payload.descripcion.strip() if payload.descripcion else None,
        activo=payload.activo,
    )
    db.add(nuevo_rol)
    db.flush()

    for permiso_id in set(payload.permiso_ids):
        if db.query(Permiso).filter(Permiso.id == permiso_id).first():
            db.add(RolPermiso(rol_id=nuevo_rol.id, permiso_id=permiso_id, activo=True))

    db.commit()
    rol = (
        db.query(Rol)
        .options(joinedload(Rol.permisos).joinedload(RolPermiso.permiso))
        .filter(Rol.id == nuevo_rol.id)
        .first()
    )
    return _serialize_role(rol)


@router.put("/{role_id}", response_model=RoleOut)
def update_role(
    role_id: int,
    payload: RoleUpdateRequest,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("roles:gestionar")),
):
    rol = (
        db.query(Rol)
        .options(joinedload(Rol.permisos).joinedload(RolPermiso.permiso))
        .filter(Rol.id == role_id)
        .first()
    )
    if not rol:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Rol no encontrado."
        )

    nombre = payload.nombre.strip()
    dup = db.query(Rol).filter(Rol.nombre.ilike(nombre), Rol.id != role_id).first()
    if dup:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe otro rol con ese nombre.",
        )

    rol.nombre = nombre
    rol.descripcion = payload.descripcion.strip() if payload.descripcion else None
    rol.activo = payload.activo

    db.query(RolPermiso).filter(RolPermiso.rol_id == role_id).delete()
    for permiso_id in set(payload.permiso_ids):
        if db.query(Permiso).filter(Permiso.id == permiso_id).first():
            db.add(RolPermiso(rol_id=role_id, permiso_id=permiso_id, activo=True))

    db.commit()
    db.refresh(rol)
    rol_actualizado = (
        db.query(Rol)
        .options(joinedload(Rol.permisos).joinedload(RolPermiso.permiso))
        .filter(Rol.id == role_id)
        .first()
    )
    return _serialize_role(rol_actualizado)


@router.patch("/{role_id}/status", response_model=RoleOut)
def toggle_role_status(
    role_id: int,
    payload: StatusToggleRequest,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("roles:gestionar")),
):
    rol = (
        db.query(Rol)
        .options(joinedload(Rol.permisos).joinedload(RolPermiso.permiso))
        .filter(Rol.id == role_id)
        .first()
    )
    if not rol:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Rol no encontrado."
        )
    if rol.nombre == "Administrador" and not payload.activo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede desactivar el rol Administrador.",
        )

    rol.activo = payload.activo
    db.commit()
    db.refresh(rol)
    return _serialize_role(rol)


@router.delete("/{role_id}")
def delete_role(
    role_id: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_permission("roles:gestionar")),
):
    rol = db.query(Rol).filter(Rol.id == role_id).first()
    if not rol:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Rol no encontrado."
        )
    if rol.nombre in ("Administrador", "Empleado", "Cliente"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Los roles base del sistema no se pueden eliminar.",
        )
    if db.query(Usuario).filter(Usuario.rol_id == role_id).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="No se puede eliminar un rol que tiene usuarios asignados.",
        )

    db.delete(rol)
    db.commit()
    return {"message": "Rol eliminado correctamente."}
