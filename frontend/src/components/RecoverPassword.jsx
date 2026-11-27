import { useState, useEffect } from "react";
import {
  validateEmail,
  sanitizeInputByField,
  getFieldStatusClasses,
} from "../utils/validators";
import { recoverUserPassword } from "../services/authService";

const RecoverPassword = ({ onBackToLogin }) => {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (touched || email) {
      setError(validateEmail(email));
    } else {
      setError("");
    }
  }, [email, touched]);

  const handleChange = (event) => {
    const sanitized = sanitizeInputByField("email", event.target.value);
    setEmail(sanitized);
    setTouched(true);
    setStatusMessage({ type: "", text: "" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setTouched(true);

    const validationError = validateEmail(email);
    setError(validationError);
    if (validationError) return;

    setIsSubmitting(true);
    setStatusMessage({ type: "", text: "" });

    try {
      const response = await recoverUserPassword(email.trim());
      setStatusMessage({
        type: "success",
        text:
          response.message ||
          "Si el correo está registrado, recibirás instrucciones para restablecer tu contraseña.",
      });
    } catch (err) {
      setStatusMessage({
        type: "error",
        text: err.message || "No se pudo procesar la solicitud.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-8 shadow-lg">
      <div className="text-center">
        <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 uppercase">
          Soporte de cuenta
        </span>
        <h2 className="mt-3 text-2xl font-bold text-stone-900">
          Recuperar contraseña
        </h2>
        <p className="mt-2 text-sm text-stone-600">
          Ingresa tu correo electrónico registrado para solicitar el
          restablecimiento de tu clave.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="recover-email"
            className="block text-sm font-semibold text-stone-700"
          >
            Correo electrónico
          </label>
          <div className="relative mt-1.5">
            <input
              id="recover-email"
              type="email"
              value={email}
              onChange={handleChange}
              onBlur={() => setTouched(true)}
              placeholder="correo@ejemplo.com"
              autoComplete="email"
              className={`w-full rounded-xl border px-4 py-2.5 text-sm text-stone-900 transition focus:ring-2 focus:outline-none ${getFieldStatusClasses(
                email,
                error,
                touched
              )}`}
            />
          </div>
          {error && (touched || email) && (
            <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
          )}
          {!error && email && (
            <p className="mt-1.5 text-xs font-medium text-emerald-600">
              Formato de correo válido.
            </p>
          )}
        </div>

        {statusMessage.text && (
          <div
            role="alert"
            className={`rounded-xl border px-4 py-3 text-sm ${
              statusMessage.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {statusMessage.text}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-amber-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Enviando solicitud..." : "Recuperar contraseña"}
        </button>
      </form>

      <div className="mt-6 text-center">
        <button
          type="button"
          onClick={onBackToLogin}
          className="text-sm font-semibold text-teal-700 transition hover:text-teal-800 hover:underline"
        >
          ← Volver al inicio de sesión
        </button>
      </div>
    </div>
  );
};

export default RecoverPassword;
