import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { createAdoption } from "../services/adminService";
import { loginUser } from "../services/authService";
import {
  FIELD_LIMITS,
  sanitizeInputByField,
  validateEmail,
  getFieldStatusClasses,
} from "../utils/validators";
import { resolveDogImage } from "../utils/dogImages";
import RegisterModal from "./RegisterModal";

const AdoptionRequestModal = ({ dog, onClose }) => {
  const { user, isAuthenticated, setSession } = useAuth();

  const [motivo, setMotivo] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [submitted, setSubmitted] = useState(false);

  // Estado de inicio de sesión rápido cuando el visitante aún no está autenticado
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [registerOpen, setRegisterOpen] = useState(false);

  useEffect(() => {
    if (!dog) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !registerOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [dog, onClose, registerOpen]);

  if (!dog) return null;

  const dogPhoto = resolveDogImage(dog.imagen_url, dog.id - 1);

  const handleQuickLogin = async (event) => {
    event.preventDefault();
    const emailErr = validateEmail(loginEmail);
    if (emailErr) {
      setLoginError(emailErr);
      return;
    }
    if (!loginPassword) {
      setLoginError("Ingresa tu contraseña.");
      return;
    }

    setLoginLoading(true);
    setLoginError("");
    try {
      const response = await loginUser({
        email: loginEmail.trim(),
        password: loginPassword,
        remember_me: true,
      });
      setSession(response.access_token, response.user);
      setFeedback({
        type: "success",
        text: `¡Sesión iniciada como ${response.user.nombre}! Ahora envía tu solicitud para ${dog.nombre}.`,
      });
    } catch (err) {
      setLoginError(err.message || "Credenciales incorrectas.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegisterSuccess = (registeredEmail) => {
    setRegisterOpen(false);
    setLoginEmail(registeredEmail);
    setLoginPassword("");
    setLoginError("");
    setFeedback({
      type: "success",
      text: "Cuenta creada con éxito. Inicia sesión abajo para enviar tu solicitud de adopción.",
    });
  };

  const handleAdoptionSubmit = async (event) => {
    event.preventDefault();
    const trimmed = motivo.trim();
    if (trimmed.length < 10) {
      setFeedback({
        type: "error",
        text: "Cuéntanos al menos 10 caracteres sobre tu hogar y por qué quieres adoptar.",
      });
      return;
    }

    setSubmitting(true);
    setFeedback({ type: "", text: "" });
    try {
      await createAdoption({
        perro_id: dog.id,
        motivo: trimmed,
      });
      setSubmitted(true);
      setFeedback({
        type: "success",
        text: `¡Solicitud enviada! Nuestro equipo revisará tu postulación para adoptar a ${dog.nombre}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "No se pudo enviar la solicitud de adopción.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/65 p-4 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adoption-modal-title"
      >
        <div className="relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
          {/* Cabecera con foto del perro */}
          <div className="relative h-44 w-full shrink-0 bg-stone-900">
            <img
              src={dogPhoto}
              alt={dog.nombre}
              className="h-full w-full object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ventana"
              className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-xl bg-black/50 text-white transition hover:bg-black/80"
            >
              ✕
            </button>
            <div className="absolute bottom-4 left-6 right-6 text-white">
              <span className="inline-block rounded-full bg-amber-500 px-2.5 py-0.5 text-[11px] font-bold uppercase">
                {dog.estado_adopcion}
              </span>
              <h2 id="adoption-modal-title" className="mt-1 text-2xl font-bold">
                Adoptar a {dog.nombre}
              </h2>
              <p className="text-xs text-stone-200">
                {dog.raza} · {dog.edad_aprox} · {dog.tamano} · {dog.sexo}
              </p>
            </div>
          </div>

          <div className="overflow-y-auto p-6 space-y-5">
            {feedback.text && (
              <div
                role="alert"
                className={`rounded-2xl border px-4 py-3 text-sm font-medium ${
                  feedback.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {feedback.text}
              </div>
            )}

            {submitted ? (
              <div className="space-y-4 text-center py-2">
                <p className="text-sm text-stone-600">
                  Puedes hacer seguimiento al estado de tu solicitud desde tu
                  panel de usuario.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Link
                    to="/admin/adopciones"
                    onClick={onClose}
                    className="rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
                  >
                    Ver mis solicitudes
                  </Link>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100"
                  >
                    Seguir viendo perros
                  </button>
                </div>
              </div>
            ) : isAuthenticated ? (
              <form onSubmit={handleAdoptionSubmit} className="space-y-4">
                <div className="rounded-2xl bg-stone-50 p-3.5 text-xs text-stone-600">
                  Postulándote como:{" "}
                  <strong className="text-stone-900">
                    {user?.nombre} {user?.apellido}
                  </strong>{" "}
                  ({user?.email})
                </div>

                <div>
                  <label
                    htmlFor="adoption-motivo"
                    className="block text-sm font-semibold text-stone-800"
                  >
                    ¿Por qué quieres adoptar a {dog.nombre}?
                  </label>
                  <textarea
                    id="adoption-motivo"
                    rows={4}
                    required
                    minLength={10}
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    placeholder="Cuéntanos sobre tu hogar, si tienes espacio o patio, tiempo disponible y experiencia con mascotas..."
                    className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:ring-2 focus:outline-none ${getFieldStatusClasses(
                      motivo,
                      motivo && motivo.trim().length < 10
                        ? "Mínimo 10 caracteres"
                        : "",
                      Boolean(motivo)
                    )}`}
                  />
                  <p className="mt-1 text-xs text-stone-500">
                    Mínimo 10 caracteres ({motivo.trim().length}/10)
                  </p>
                </div>

                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-xl bg-amber-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-700 disabled:opacity-60"
                  >
                    {submitting
                      ? "Enviando solicitud..."
                      : "Enviar solicitud de adopción"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                  Inicia sesión o crea tu cuenta aquí mismo para enviar tu
                  solicitud de adopción para <strong>{dog.nombre}</strong>.
                </div>

                <form onSubmit={handleQuickLogin} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700">
                      Correo electrónico
                    </label>
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => {
                        setLoginEmail(
                          sanitizeInputByField("email", e.target.value)
                        );
                        setLoginError("");
                      }}
                      placeholder="correo@ejemplo.com"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700">
                      Contraseña
                    </label>
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(
                          sanitizeInputByField("password", e.target.value)
                        );
                        setLoginError("");
                      }}
                      maxLength={FIELD_LIMITS.password.max}
                      placeholder="Tu contraseña"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  {loginError && (
                    <p className="text-xs font-medium text-red-600">
                      {loginError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
                  >
                    {loginLoading
                      ? "Ingresando..."
                      : "Iniciar sesión y continuar"}
                  </button>
                </form>

                <div className="border-t border-stone-200 pt-3 text-center text-xs text-stone-600">
                  ¿No tienes cuenta todavía?{" "}
                  <button
                    type="button"
                    onClick={() => setRegisterOpen(true)}
                    className="font-semibold text-teal-700 hover:underline"
                  >
                    Crear una cuenta aquí
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <RegisterModal
        isOpen={registerOpen}
        onClose={() => setRegisterOpen(false)}
        onRegisterSuccess={handleRegisterSuccess}
      />
    </>
  );
};

export default AdoptionRequestModal;
