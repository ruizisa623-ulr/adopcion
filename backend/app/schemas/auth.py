import re
from typing import Literal
from pydantic import BaseModel, EmailStr, Field, model_validator

SPECIAL_CHAR_REGEX = re.compile(r'[!@#$%^&*(),.?":{}|<>_\-+=/\\\[\]~;]')


def validate_password_strength(password: str, nombre: str = "", apellido: str = "") -> str:
    if len(password) < 10:
        raise ValueError("La contraseña debe tener al menos 10 caracteres.")
    if not re.search(r"[A-Z]", password):
        raise ValueError("La contraseña debe incluir al menos una letra mayúscula.")
    if not re.search(r"[a-z]", password):
        raise ValueError("La contraseña debe incluir al menos una letra minúscula.")
    if not re.search(r"\d", password):
        raise ValueError("La contraseña debe incluir al menos un número.")
    if not SPECIAL_CHAR_REGEX.search(password):
        raise ValueError("La contraseña debe incluir al menos un carácter especial.")

    lowered = password.lower()
    if nombre.strip() and len(nombre.strip()) >= 2 and nombre.strip().lower() in lowered:
        raise ValueError("La contraseña no puede incluir tu nombre.")
    if apellido.strip() and len(apellido.strip()) >= 2 and apellido.strip().lower() in lowered:
        raise ValueError("La contraseña no puede incluir tu apellido.")
    return password


class RegisterClientRequest(BaseModel):
    nombre: str = Field(..., min_length=2, max_length=50)
    apellido: str = Field(..., min_length=2, max_length=50)
    tipo_documento: Literal["CC", "CE", "PAS", "TI"]
    numero_documento: str = Field(..., min_length=5, max_length=20)
    direccion: str = Field(..., min_length=6, max_length=120)
    telefono: str = Field(..., min_length=7, max_length=15)
    email: EmailStr
    password: str = Field(..., min_length=10, max_length=64)
    acepta_datos: bool

    @model_validator(mode="after")
    def validate_business_rules(self):
        if not self.acepta_datos:
            raise ValueError(
                "Debes aceptar la política de tratamiento de datos personales."
            )
        validate_password_strength(self.password, self.nombre, self.apellido)
        return self


class BootstrapAdminRequest(RegisterClientRequest):
    pass


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=64)
    remember_me: bool = False


class RecoverPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str = Field(..., min_length=10, max_length=120)
    new_password: str = Field(..., min_length=10, max_length=64)

    @model_validator(mode="after")
    def validate_new_password(self):
        validate_password_strength(self.new_password)
        return self


class UserSessionOut(BaseModel):
    id: int
    email: str
    nombre: str
    apellido: str
    rol: str
    permisos: list[str]
    activo: bool


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserSessionOut
