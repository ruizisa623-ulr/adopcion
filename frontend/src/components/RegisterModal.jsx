import { useState, useEffect } from "react";
import {
  FIELD_LIMITS,
  sanitizeInputByField,
  validateRegisterField,
  getPasswordChecks,
  getFieldStatusClasses,
} from "../utils/validators";
import { bootstrapFirstAdmin, registerClient } from "../services/authService";

const INITIAL_VALUES = {
  nombre: "",
  apellido: "",
  tipoDocumento: "CC",
  numeroDocumento: "",
  direccion: "",
  telefono: "",
  email: "",
  password: "",
  confirmPassword: "",
  aceptaDatos: false,
};

const RegisterModal = ({
  isOpen,
  onClose,
  onRegisterSuccess,
  mode = "client",
}) => {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitMessage, setSubmitMessage] = useState({ type: "", text: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isAdminBootstrap = mode === "admin";

  // Bloquea el scroll de la página principal y permite cerrar con Escape
  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Validación en tiempo real de los campos
  useEffect(() => {
    const nextErrors = {};
    Object.keys(INITIAL_VALUES).forEach((field) => {
      if (touched[field] || values[field]) {
        const msg = validateRegisterField(field, values);
        if (msg) nextErrors[field] = msg;
      }
    });
    setErrors(nextErrors);
  }, [values, touched]);

  if (!isOpen) return null;

  const passwordChecks = getPasswordChecks(
    values.password,
    values.nombre,
    values.apellido
  );
  const passwordsMatch =
    Boolean(values.confirmPassword) &&
    values.confirmPassword === values.password;

  const handleFieldChange = (event) => {
    const { name, value, type, checked } = event.target;
    setSubmitMessage({ type: "", text: "" });

    setValues((prev) => {
      if (type === "checkbox") {
        return { ...prev, [name]: checked };
      }

      const nextDocType = name === "tipoDocumento" ? value : prev.tipoDocumento;
      const sanitized = sanitizeInputByField(name, value, nextDocType);
      const updated = { ...prev, [name]: sanitized };

      if (name === "tipoDocumento") {
        updated.numeroDocumento = sanitizeInputByField(
          "numeroDocumento",
          prev.numeroDocumento,
          value
        );
      }

      return updated;
    });

    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleClose = () => {
    setSubmitMessage({ type: "", text: "" });
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const allTouched = {};
    const allErrors = {};
    Object.keys(INITIAL_VALUES).forEach((field) => {
      allTouched[field] = true;
      const msg = validateRegisterField(field, values);
      if (msg) allErrors[field] = msg;
    });

    setTouched(allTouched);
    setErrors(allErrors);

    if (Object.keys(allErrors).length > 0) {
      setSubmitMessage({
        type: "error",
        text: "Por favor corrige los campos resaltados antes de continuar.",
      });
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage({ type: "", text: "" });

    const payload = {
      nombre: values.nombre.trim(),
      apellido: values.apellido.trim(),
      tipo_documento: values.tipoDocumento,
      numero_documento: values.numeroDocumento.trim(),
      direccion: values.direccion.trim(),
      telefono: values.telefono.trim(),
      email: values.email.trim(),
      password: values.password,
      acepta_datos: values.aceptaDatos,
    };

    try {
      if (isAdminBootstrap) {
        await bootstrapFirstAdmin(payload);
      } else {
        await registerClient(payload);
      }

      const registeredEmail = values.email.trim();
      setValues(INITIAL_VALUES);
      setTouched({});
      onRegisterSuccess(registeredEmail, isAdminBootstrap);
    } catch (err) {
      setSubmitMessage({
        type: "error",
        text: err.message || "No se pudo completar el registro.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStatusHint = (field, validLabel) => {
    if (errors[field] && (touched[field] || values[field])) {
      return (
        <p className="mt-1 text-xs font-medium text-red-600">{errors[field]}</p>
      );
    }
    if (!errors[field] && values[field]) {
      return (
        <p className="mt-1 text-xs font-medium text-emerald-600">
          ✓ {validLabel}
        </p>
      );
    }
    return <p className="mt-1 text-xs text-stone-400">Campo obligatorio</p>;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-modal-title"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Cabecera del Modal */}
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4 sm:px-8">
          <div>
            <span className="text-xs font-semibold tracking-wide text-amber-600 uppercase">
              Huellas de Amor
            </span>
            <h2
              id="register-modal-title"
              className="text-xl font-bold text-stone-900 sm:text-2xl"
            >
              {isAdminBootstrap
                ? "Configurar primer Administrador"
                : "Crear cuenta de cliente"}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar ventana de registro"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
          >
            ✕
          </button>
        </div>

        {/* Cuerpo con scroll */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="overflow-y-auto px-6 py-6 sm:px-8 space-y-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-nombre"
                className="block text-sm font-semibold text-stone-700"
              >
                Nombre
              </label>
              <input
                id="reg-nombre"
                name="nombre"
                type="text"
                value={values.nombre}
                onChange={handleFieldChange}
                onBlur={() => handleBlur("nombre")}
                maxLength={FIELD_LIMITS.nombre.max}
                placeholder="Ej. Laura"
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:ring-2 focus:outline-none ${getFieldStatusClasses(
                  values.nombre,
                  errors.nombre,
                  touched.nombre
                )}`}
              />
              {renderStatusHint("nombre", "Nombre válido")}
            </div>

            <div>
              <label
                htmlFor="reg-apellido"
                className="block text-sm font-semibold text-stone-700"
              >
                Apellido
              </label>
              <input
                id="reg-apellido"
                name="apellido"
                type="text"
                value={values.apellido}
                onChange={handleFieldChange}
                onBlur={() => handleBlur("apellido")}
                maxLength={FIELD_LIMITS.apellido.max}
                placeholder="Ej. Gómez"
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:ring-2 focus:outline-none ${getFieldStatusClasses(
                  values.apellido,
                  errors.apellido,
                  touched.apellido
                )}`}
              />
              {renderStatusHint("apellido", "Apellido válido")}
            </div>

            <div>
              <label
                htmlFor="reg-tipo-doc"
                className="block text-sm font-semibold text-stone-700"
              >
                Tipo de documento
              </label>
              <select
                id="reg-tipo-doc"
                name="tipoDocumento"
                value={values.tipoDocumento}
                onChange={handleFieldChange}
                onBlur={() => handleBlur("tipoDocumento")}
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:ring-2 focus:outline-none ${getFieldStatusClasses(
                  values.tipoDocumento,
                  errors.tipoDocumento,
                  touched.tipoDocumento
                )}`}
              >
                <option value="CC">Cédula de Ciudadanía (CC)</option>
                <option value="CE">Cédula de Extranjería (CE)</option>
                <option value="PAS">Pasaporte (PAS)</option>
                <option value="TI">Tarjeta de Identidad (TI)</option>
              </select>
              {renderStatusHint("tipoDocumento", "Documento seleccionado")}
            </div>

            <div>
              <label
                htmlFor="reg-num-doc"
                className="block text-sm font-semibold text-stone-700"
              >
                Número de documento
              </label>
              <input
                id="reg-num-doc"
                name="numeroDocumento"
                type="text"
                value={values.numeroDocumento}
                onChange={handleFieldChange}
                onBlur={() => handleBlur("numeroDocumento")}
                maxLength={FIELD_LIMITS.numeroDocumento.max}
                placeholder="Ej. 1020304050"
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:ring-2 focus:outline-none ${getFieldStatusClasses(
                  values.numeroDocumento,
                  errors.numeroDocumento,
                  touched.numeroDocumento
                )}`}
              />
              {renderStatusHint("numeroDocumento", "Documento válido")}
            </div>

            <div>
              <label
                htmlFor="reg-direccion"
                className="block text-sm font-semibold text-stone-700"
              >
                Dirección
              </label>
              <input
                id="reg-direccion"
                name="direccion"
                type="text"
                value={values.direccion}
                onChange={handleFieldChange}
                onBlur={() => handleBlur("direccion")}
                maxLength={FIELD_LIMITS.direccion.max}
                placeholder="Ej. Calle 45 # 23 - 10"
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:ring-2 focus:outline-none ${getFieldStatusClasses(
                  values.direccion,
                  errors.direccion,
                  touched.direccion
                )}`}
              />
              {renderStatusHint("direccion", "Dirección válida")}
            </div>

            <div>
              <label
                htmlFor="reg-telefono"
                className="block text-sm font-semibold text-stone-700"
              >
                Teléfono
              </label>
              <input
                id="reg-telefono"
                name="telefono"
                type="tel"
                value={values.telefono}
                onChange={handleFieldChange}
                onBlur={() => handleBlur("telefono")}
                maxLength={FIELD_LIMITS.telefono.max}
                placeholder="Ej. 3001234567"
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:ring-2 focus:outline-none ${getFieldStatusClasses(
                  values.telefono,
                  errors.telefono,
                  touched.telefono
                )}`}
              />
              {renderStatusHint("telefono", "Teléfono válido")}
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="block text-sm font-semibold text-stone-700"
            >
              Correo electrónico
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              value={values.email}
              onChange={handleFieldChange}
              onBlur={() => handleBlur("email")}
              maxLength={FIELD_LIMITS.email.max}
              placeholder="correo@ejemplo.com"
              className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:ring-2 focus:outline-none ${getFieldStatusClasses(
                values.email,
                errors.email,
                touched.email
              )}`}
            />
            {renderStatusHint("email", "Correo electrónico válido")}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-password"
                className="block text-sm font-semibold text-stone-700"
              >
                Contraseña
              </label>
              <div className="relative mt-1.5">
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={values.password}
                  onChange={handleFieldChange}
                  onBlur={() => handleBlur("password")}
                  maxLength={FIELD_LIMITS.password.max}
                  placeholder="Mínimo 10 caracteres"
                  className={`w-full rounded-xl border px-3.5 py-2.5 pr-16 text-sm transition focus:ring-2 focus:outline-none ${getFieldStatusClasses(
                    values.password,
                    errors.password,
                    touched.password
                  )}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-2.5 my-auto text-xs font-semibold text-stone-500 hover:text-stone-800"
                >
                  {showPassword ? "Ocultar" : "Ver"}
                </button>
              </div>
              {renderStatusHint("password", "Contraseña segura")}
            </div>

            <div>
              <label
                htmlFor="reg-confirm-password"
                className="block text-sm font-semibold text-stone-700"
              >
                Confirmación de contraseña
              </label>
              <div className="relative mt-1.5">
                <input
                  id="reg-confirm-password"
                  name="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  value={values.confirmPassword}
                  onChange={handleFieldChange}
                  onBlur={() => handleBlur("confirmPassword")}
                  maxLength={FIELD_LIMITS.password.max}
                  placeholder="Repite la contraseña"
                  className={`w-full rounded-xl border px-3.5 py-2.5 pr-16 text-sm transition focus:ring-2 focus:outline-none ${getFieldStatusClasses(
                    values.confirmPassword,
                    errors.confirmPassword,
                    touched.confirmPassword
                  )}`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  className="absolute inset-y-0 right-2.5 my-auto text-xs font-semibold text-stone-500 hover:text-stone-800"
                >
                  {showConfirm ? "Ocultar" : "Ver"}
                </button>
              </div>
              {renderStatusHint("confirmPassword", "Las contraseñas coinciden")}
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
            <p className="text-xs font-semibold tracking-wide text-stone-700 uppercase">
              Requisitos de seguridad de la contraseña
            </p>
            <ul className="mt-2.5 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
              {passwordChecks.map((check) => (
                <li
                  key={check.id}
                  className={`flex items-center gap-2 font-medium ${
                    check.valid ? "text-emerald-700" : "text-stone-500"
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] ${
                      check.valid
                        ? "bg-emerald-500 text-white"
                        : "bg-stone-200 text-stone-500"
                    }`}
                  >
                    {check.valid ? "✓" : "○"}
                  </span>
                  {check.label}
                </li>
              ))}
              <li
                className={`flex items-center gap-2 font-medium sm:col-span-2 ${
                  passwordsMatch ? "text-emerald-700" : "text-stone-500"
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] ${
                    passwordsMatch
                      ? "bg-emerald-500 text-white"
                      : "bg-stone-200 text-stone-500"
                  }`}
                >
                  {passwordsMatch ? "✓" : "○"}
                </span>
                Coincidir con la confirmación de contraseña
              </li>
            </ul>
          </div>

          <div>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                name="aceptaDatos"
                checked={values.aceptaDatos}
                onChange={handleFieldChange}
                className="mt-0.5 h-4 w-4 rounded border-stone-300 text-amber-600 focus:ring-amber-500"
              />
              <span className="text-xs leading-relaxed text-stone-600">
                Acepto la{" "}
                <strong className="text-stone-800">
                  política de tratamiento de datos personales
                </strong>{" "}
                y autorizo a Huellas de Amor el uso de mis datos para gestionar
                mi cuenta y proceso de adopción.
              </span>
            </label>
            {errors.aceptaDatos && touched.aceptaDatos && (
              <p className="mt-1 text-xs font-medium text-red-600">
                {errors.aceptaDatos}
              </p>
            )}
          </div>

          {submitMessage.text && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {submitMessage.text}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-stone-200 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-amber-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? "Guardando..."
                : isAdminBootstrap
                ? "Crear Administrador"
                : "Crear cuenta"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterModal;
