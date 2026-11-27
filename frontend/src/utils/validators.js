export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const NAME_REGEX = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/;
export const DIGITS_ONLY_REGEX = /^\d+$/;
export const ALPHANUMERIC_DOC_REGEX = /^[a-zA-Z0-9-]+$/;

export const FIELD_LIMITS = {
  nombre: { min: 2, max: 50 },
  apellido: { min: 2, max: 50 },
  numeroDocumento: { min: 5, max: 15 },
  direccion: { min: 6, max: 120 },
  telefono: { min: 7, max: 10 },
  email: { min: 5, max: 100 },
  password: { min: 10, max: 64 },
};

export const sanitizeInputByField = (name, value, tipoDocumento = "CC") => {
  switch (name) {
    case "nombre":
    case "apellido":
      return value
        .replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]/g, "")
        .slice(0, FIELD_LIMITS[name].max);
    case "telefono":
      return value.replace(/\D/g, "").slice(0, FIELD_LIMITS.telefono.max);
    case "numeroDocumento":
      if (tipoDocumento === "PAS") {
        return value
          .replace(/[^a-zA-Z0-9-]/g, "")
          .toUpperCase()
          .slice(0, FIELD_LIMITS.numeroDocumento.max);
      }
      return value.replace(/\D/g, "").slice(0, FIELD_LIMITS.numeroDocumento.max);
    case "direccion":
      return value.slice(0, FIELD_LIMITS.direccion.max);
    case "email":
      return value.replace(/\s/g, "").slice(0, FIELD_LIMITS.email.max);
    case "password":
    case "confirmPassword":
      return value.slice(0, FIELD_LIMITS.password.max);
    default:
      return value;
  }
};

export const getPasswordChecks = (password, nombre = "", apellido = "") => {
  const normalizedPass = password.toLowerCase();
  const cleanNombre = nombre.trim().toLowerCase();
  const cleanApellido = apellido.trim().toLowerCase();

  const containsName =
    (cleanNombre.length >= 2 && normalizedPass.includes(cleanNombre)) ||
    (cleanApellido.length >= 2 && normalizedPass.includes(cleanApellido));

  return [
    {
      id: "length",
      label: "Mínimo 10 caracteres",
      valid: password.length >= FIELD_LIMITS.password.min,
    },
    {
      id: "uppercase",
      label: "Al menos una letra mayúscula",
      valid: /[A-Z]/.test(password),
    },
    {
      id: "lowercase",
      label: "Al menos una letra minúscula",
      valid: /[a-z]/.test(password),
    },
    {
      id: "number",
      label: "Al menos un número",
      valid: /\d/.test(password),
    },
    {
      id: "special",
      label: "Al menos un carácter especial (!@#$%^&*...)",
      valid: /[!@#$%^&*(),.?":{}|<>_\-+=/\\[\]~;]/.test(password),
    },
    {
      id: "noName",
      label: "No incluir tu nombre ni apellido",
      valid: password.length > 0 && !containsName,
    },
  ];
};

export const validateEmail = (email) => {
  const trimmed = email.trim();
  if (!trimmed) return "El correo electrónico es obligatorio.";
  if (trimmed.length < FIELD_LIMITS.email.min) {
    return "El correo electrónico es demasiado corto.";
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return "Ingresa un correo electrónico válido (ejemplo@dominio.com).";
  }
  return "";
};

export const validateRegisterField = (name, values) => {
  const value = values[name];

  switch (name) {
    case "nombre": {
      const trimmed = value.trim();
      if (!trimmed) return "El nombre es obligatorio.";
      if (trimmed.length < FIELD_LIMITS.nombre.min) {
        return `Debe tener al menos ${FIELD_LIMITS.nombre.min} caracteres.`;
      }
      if (!NAME_REGEX.test(trimmed)) {
        return "El nombre solo debe contener letras y espacios.";
      }
      return "";
    }
    case "apellido": {
      const trimmed = value.trim();
      if (!trimmed) return "El apellido es obligatorio.";
      if (trimmed.length < FIELD_LIMITS.apellido.min) {
        return `Debe tener al menos ${FIELD_LIMITS.apellido.min} caracteres.`;
      }
      if (!NAME_REGEX.test(trimmed)) {
        return "El apellido solo debe contener letras y espacios.";
      }
      return "";
    }
    case "tipoDocumento":
      if (!value) return "Selecciona un tipo de documento.";
      return "";
    case "numeroDocumento": {
      const trimmed = value.trim();
      if (!trimmed) return "El número de documento es obligatorio.";
      if (trimmed.length < FIELD_LIMITS.numeroDocumento.min) {
        return `Debe tener mínimo ${FIELD_LIMITS.numeroDocumento.min} caracteres.`;
      }
      if (values.tipoDocumento === "PAS") {
        if (!ALPHANUMERIC_DOC_REGEX.test(trimmed)) {
          return "El pasaporte solo permite letras, números y guiones.";
        }
      } else if (!DIGITS_ONLY_REGEX.test(trimmed)) {
        return "El número de documento solo debe contener dígitos.";
      }
      return "";
    }
    case "direccion": {
      const trimmed = value.trim();
      if (!trimmed) return "La dirección es obligatoria.";
      if (trimmed.length < FIELD_LIMITS.direccion.min) {
        return `Ingresa una dirección válida (mínimo ${FIELD_LIMITS.direccion.min} caracteres).`;
      }
      return "";
    }
    case "telefono": {
      const trimmed = value.trim();
      if (!trimmed) return "El teléfono es obligatorio.";
      if (!DIGITS_ONLY_REGEX.test(trimmed)) {
        return "El teléfono solo debe contener números.";
      }
      if (trimmed.length < FIELD_LIMITS.telefono.min) {
        return `Debe tener entre ${FIELD_LIMITS.telefono.min} y ${FIELD_LIMITS.telefono.max} dígitos.`;
      }
      return "";
    }
    case "email":
      return validateEmail(value);
    case "password": {
      if (!value) return "La contraseña es obligatoria.";
      const failed = getPasswordChecks(
        value,
        values.nombre,
        values.apellido
      ).find((check) => !check.valid);
      return failed ? `Falta cumplir: ${failed.label.toLowerCase()}.` : "";
    }
    case "confirmPassword":
      if (!value) return "Debes confirmar tu contraseña.";
      if (value !== values.password) {
        return "Las contraseñas no coinciden.";
      }
      return "";
    case "aceptaDatos":
      if (!value) {
        return "Debes aceptar la política de tratamiento de datos personales.";
      }
      return "";
    default:
      return "";
  }
};

export const getFieldStatusClasses = (value, error, touched) => {
  if (error && (touched || Boolean(value))) {
    return "border-red-500 bg-red-50/40 focus:border-red-500 focus:ring-red-200";
  }
  if (!error && value) {
    return "border-emerald-500 bg-emerald-50/30 focus:border-emerald-500 focus:ring-emerald-200";
  }
  return "border-stone-300 bg-white focus:border-amber-500 focus:ring-amber-200";
};
