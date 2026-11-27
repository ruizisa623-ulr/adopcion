from datetime import datetime
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship
from app.database.connection import Base


class Rol(Base):
    __tablename__ = "roles"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(50), unique=True, nullable=False)
    descripcion = Column(String(255))
    activo = Column(Boolean, nullable=False, default=True)
    creado_en = Column(DateTime, nullable=False, default=datetime.utcnow)

    usuarios = relationship("Usuario", back_populates="rol")
    permisos = relationship(
        "RolPermiso", back_populates="rol", cascade="all, delete-orphan"
    )


class Permiso(Base):
    __tablename__ = "permisos"

    id = Column(Integer, primary_key=True, index=True)
    codigo = Column(String(80), unique=True, nullable=False)
    nombre = Column(String(100), nullable=False)
    descripcion = Column(String(255))
    activo = Column(Boolean, nullable=False, default=True)
    creado_en = Column(DateTime, nullable=False, default=datetime.utcnow)

    roles = relationship(
        "RolPermiso", back_populates="permiso", cascade="all, delete-orphan"
    )


class RolPermiso(Base):
    __tablename__ = "roles_permisos"
    __table_args__ = (
        UniqueConstraint("rol_id", "permiso_id", name="uq_rol_permiso"),
    )

    id = Column(Integer, primary_key=True, index=True)
    rol_id = Column(Integer, ForeignKey("roles.id", ondelete="CASCADE"), nullable=False)
    permiso_id = Column(
        Integer, ForeignKey("permisos.id", ondelete="CASCADE"), nullable=False
    )
    activo = Column(Boolean, nullable=False, default=True)
    creado_en = Column(DateTime, nullable=False, default=datetime.utcnow)

    rol = relationship("Rol", back_populates="permisos")
    permiso = relationship("Permiso", back_populates="roles")


class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(100), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    rol_id = Column(Integer, ForeignKey("roles.id", ondelete="RESTRICT"), nullable=False)
    activo = Column(Boolean, nullable=False, default=True)
    creado_en = Column(DateTime, nullable=False, default=datetime.utcnow)
    actualizado_en = Column(
        DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    rol = relationship("Rol", back_populates="usuarios")
    cliente = relationship(
        "Cliente", back_populates="usuario", uselist=False, cascade="all, delete-orphan"
    )
    recuperaciones = relationship(
        "RecuperacionContrasena",
        back_populates="usuario",
        cascade="all, delete-orphan",
    )


class Cliente(Base):
    __tablename__ = "clientes"

    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(
        Integer, ForeignKey("usuarios.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    nombre = Column(String(50), nullable=False)
    apellido = Column(String(50), nullable=False)
    tipo_documento = Column(String(10), nullable=False)
    numero_documento = Column(String(20), unique=True, nullable=False)
    direccion = Column(String(120), nullable=False)
    telefono = Column(String(15), nullable=False)
    acepta_datos = Column(Boolean, nullable=False, default=False)
    activo = Column(Boolean, nullable=False, default=True)
    creado_en = Column(DateTime, nullable=False, default=datetime.utcnow)

    usuario = relationship("Usuario", back_populates="cliente")
    solicitudes = relationship("SolicitudAdopcion", back_populates="cliente")


class Perro(Base):
    __tablename__ = "perros"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(60), nullable=False)
    raza = Column(String(80), nullable=False)
    edad_aprox = Column(String(40), nullable=False)
    tamano = Column(String(20), nullable=False)
    sexo = Column(String(15), nullable=False)
    estado_salud = Column(String(150), nullable=False)
    descripcion = Column(Text, nullable=False)
    estado_adopcion = Column(String(25), nullable=False, default="Disponible")
    imagen_url = Column(String(255))
    activo = Column(Boolean, nullable=False, default=True)
    creado_en = Column(DateTime, nullable=False, default=datetime.utcnow)

    solicitudes = relationship("SolicitudAdopcion", back_populates="perro")


class Servicio(Base):
    __tablename__ = "servicios"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), unique=True, nullable=False)
    descripcion = Column(Text, nullable=False)
    duracion_estimada = Column(String(50))
    activo = Column(Boolean, nullable=False, default=True)
    creado_en = Column(DateTime, nullable=False, default=datetime.utcnow)


class SolicitudAdopcion(Base):
    __tablename__ = "solicitudes_adopcion"

    id = Column(Integer, primary_key=True, index=True)
    cliente_id = Column(
        Integer, ForeignKey("clientes.id", ondelete="RESTRICT"), nullable=False
    )
    perro_id = Column(
        Integer, ForeignKey("perros.id", ondelete="RESTRICT"), nullable=False
    )
    motivo = Column(Text, nullable=False)
    estado = Column(String(25), nullable=False, default="Pendiente")
    activo = Column(Boolean, nullable=False, default=True)
    fecha_solicitud = Column(DateTime, nullable=False, default=datetime.utcnow)

    cliente = relationship("Cliente", back_populates="solicitudes")
    perro = relationship("Perro", back_populates="solicitudes")


class RecuperacionContrasena(Base):
    __tablename__ = "recuperacion_contrasena"

    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(
        Integer, ForeignKey("usuarios.id", ondelete="CASCADE"), nullable=False
    )
    token = Column(String(120), unique=True, nullable=False)
    expira_en = Column(DateTime, nullable=False)
    usado = Column(Boolean, nullable=False, default=False)
    creado_en = Column(DateTime, nullable=False, default=datetime.utcnow)

    usuario = relationship("Usuario", back_populates="recuperaciones")
