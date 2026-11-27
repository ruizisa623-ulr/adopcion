from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, EmailStr, Field, model_validator
from app.schemas.auth import validate_password_strength


class StatusToggleRequest(BaseModel):
    activo: bool


class PermisoOut(BaseModel):
    id: int
    codigo: str
    nombre: str
    descripcion: Optional[str] = None
    activo: bool

    class Config:
        from_attributes = True


class RoleCreateRequest(BaseModel):
    nombre: str = Field(..., min_length=2, max_length=50)
    descripcion: Optional[str] = Field(default=None, max_length=255)
    permiso_ids: list[int] = Field(default_factory=list)
    activo: bool = True


class RoleUpdateRequest(BaseModel):
    nombre: str = Field(..., min_length=2, max_length=50)
    descripcion: Optional[str] = Field(default=None, max_length=255)
    permiso_ids: list[int] = Field(default_factory=list)
    activo: bool = True


class RoleOut(BaseModel):
    id: int
    nombre: str
    descripcion: Optional[str] = None
    activo: bool
    permisos: list[PermisoOut] = Field(default_factory=list)


class UserCreateRequest(BaseModel):
    nombre: str = Field(..., min_length=2, max_length=50)
    apellido: str = Field(..., min_length=2, max_length=50)
    tipo_documento: Literal["CC", "CE", "PAS", "TI"]
    numero_documento: str = Field(..., min_length=5, max_length=20)
    direccion: str = Field(..., min_length=6, max_length=120)
    telefono: str = Field(..., min_length=7, max_length=15)
    email: EmailStr
    password: str = Field(..., min_length=10, max_length=64)
    rol_id: int
    activo: bool = True

    @model_validator(mode="after")
    def validate_password(self):
        validate_password_strength(self.password, self.nombre, self.apellido)
        return self


class UserUpdateRequest(BaseModel):
    nombre: str = Field(..., min_length=2, max_length=50)
    apellido: str = Field(..., min_length=2, max_length=50)
    tipo_documento: Literal["CC", "CE", "PAS", "TI"]
    numero_documento: str = Field(..., min_length=5, max_length=20)
    direccion: str = Field(..., min_length=6, max_length=120)
    telefono: str = Field(..., min_length=7, max_length=15)
    email: EmailStr
    rol_id: int
    activo: bool = True
    password: Optional[str] = Field(default=None, min_length=10, max_length=64)

    @model_validator(mode="after")
    def validate_optional_password(self):
        if self.password:
            validate_password_strength(self.password, self.nombre, self.apellido)
        return self


class UserOut(BaseModel):
    id: int
    email: str
    rol_id: int
    rol_nombre: str
    nombre: str
    apellido: str
    tipo_documento: str
    numero_documento: str
    direccion: str
    telefono: str
    activo: bool
    creado_en: datetime


class DogCreateRequest(BaseModel):
    nombre: str = Field(..., min_length=2, max_length=60)
    raza: str = Field(..., min_length=2, max_length=80)
    edad_aprox: str = Field(..., min_length=2, max_length=40)
    tamano: Literal["Pequeño", "Mediano", "Grande"]
    sexo: Literal["Macho", "Hembra"]
    estado_salud: str = Field(..., min_length=3, max_length=150)
    descripcion: str = Field(..., min_length=5)
    estado_adopcion: Literal["Disponible", "En proceso", "Adoptado"] = "Disponible"
    imagen_url: Optional[str] = Field(default=None, max_length=255)
    activo: bool = True


class DogImageUploadRequest(BaseModel):
    filename: str = Field(..., min_length=1, max_length=150)
    data_url: str = Field(..., min_length=20)


class DogUpdateRequest(DogCreateRequest):
    pass


class DogOut(BaseModel):
    id: int
    nombre: str
    raza: str
    edad_aprox: str
    tamano: str
    sexo: str
    estado_salud: str
    descripcion: str
    estado_adopcion: str
    imagen_url: Optional[str] = None
    activo: bool
    creado_en: datetime

    class Config:
        from_attributes = True


class ServiceCreateRequest(BaseModel):
    nombre: str = Field(..., min_length=3, max_length=100)
    descripcion: str = Field(..., min_length=5)
    duracion_estimada: Optional[str] = Field(default=None, max_length=50)
    activo: bool = True


class ServiceUpdateRequest(ServiceCreateRequest):
    pass


class ServiceOut(BaseModel):
    id: int
    nombre: str
    descripcion: str
    duracion_estimada: Optional[str] = None
    activo: bool
    creado_en: datetime

    class Config:
        from_attributes = True


class AdoptionCreateRequest(BaseModel):
    perro_id: int
    motivo: str = Field(..., min_length=10)
    cliente_id: Optional[int] = None


class AdoptionUpdateRequest(BaseModel):
    estado: Literal["Pendiente", "En revisión", "Aprobada", "Rechazada"]
    motivo: Optional[str] = Field(default=None, min_length=10)
    activo: bool = True


class AdoptionOut(BaseModel):
    id: int
    cliente_id: int
    cliente_nombre: str
    cliente_email: str
    perro_id: int
    perro_nombre: str
    motivo: str
    estado: str
    activo: bool
    fecha_solicitud: datetime
