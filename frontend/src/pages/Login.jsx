import { useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import RecoverPassword from "../components/RecoverPassword";
import RegisterModal from "../components/RegisterModal";
import {
  FIELD_LIMITS,
  sanitizeInputByField,
  validateEmail,
  getFieldStatusClasses,
} from "../utils/validators";
import { getBootstrapStatus, loginUser } from "../services/authService";
import { useAuth } from "../hooks/useAuth";

const REMEMBERED_EMAIL_KEY = "huellas_remembered_email";

const Login = () => {
  const navigate = useNavigate();
  const { isAuthenticated, setSession } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });
  const [errors, setErrors] = useState({ email: "", password: "" });
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [showRecover, setShowRecover] = useState(false);
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    mode: "client",
  });
  const [needsAdminBootstrap, setNeedsAdminBootstrap] = useState(false);

  useEffect(() => {
    const savedEmail = localStorage.getItem(REMEMBERED_EMAIL_KEY);
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }

    getBootstrapStatus()
      .then((data) => {
        setNeedsAdminBootstrap(!data.admin_exists);
      })
      .catch(() => {
        setNeedsAdminBootstrap(false);
      });
  }, []);

  useEffect(() => {
    const nextErrors = { email: "", password: "" };

    if (touched.email || email) {
      nextErrors.email = validateEmail(email);
    }

    if (touched.password || password) {
      if (!password) {
        nextErrors.password = "La contraseña es obligatoria.";
      } else if (password.length < FIELD_LIMITS.password.min) {
        nextErrors.password = `Debe tener al menos ${FIELD_LIMITS.password.min} caracteres.`;
      }
    }

    setErrors(nextErrors);
  }, [email, password, touched]);

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleEmailChange = (event) => {
    setEmail(sanitizeInputByField("email", event.target.value));
    setTouched((prev) => ({ ...prev, email: true }));
    setFeedback({ type: "", text: "" });
  };

  const handlePasswordChange = (event) => {
    setPassword(sanitizeInputByField("password", event.target.value));
    setTouched((prev) => ({ ...prev, password: true }));
    setFeedback({ type: "", text: "" });
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setTouched({ email: true, password: true });

    const emailError = validateEmail(email);
    const passwordError = !password
      ? "La contraseña es obligatoria."
      : password.length < FIELD_LIMITS.password.min
      ? `Debe tener al menos ${FIELD_LIMITS.password.min} caracteres.`
      : "";

    setErrors({ email: emailError, password: passwordError });
    if (emailError || passwordError) return;

    if (rememberMe) {
      localStorage.setItem(REMEMBERED_EMAIL_KEY, email.trim());
    } else {
      localStorage.removeItem(REMEMBERED_EMAIL_KEY);
    }

    setIsSubmitting(true);
    setFeedback({ type: "", text: "" });

    try {
      const response = await loginUser({
        email: email.trim(),
        password,
        remember_me: rememberMe,
      });

      setSession(response.access_token, response.user);
      navigate("/admin");
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Credenciales incorrectas.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSuccess = (registeredEmail, wasAdmin) => {
    setModalConfig({ isOpen: false, mode: "client" });
    if (wasAdmin) {
      setNeedsAdminBootstrap(false);
    }
    setEmail(registeredEmail);
    setPassword("");
    setTouched({ email: true, password: false });
    setFeedback({
      type: "success",
      text: wasAdmin
        ? "Primer Administrador creado con éxito. Ahora inicia sesión para abrir el panel."
        : "Cuenta creada con éxito. Ahora puedes iniciar sesión con tus credenciales.",
    });
  };

  return (
    <main className="flex min-h-[calc(100vh-12rem)] items-center justify-center bg-gradient-to-b from-amber-50/70 via-stone-50 to-stone-50 px-4 py-12 sm:px-6">
      {showRecover ? (
        <RecoverPassword onBackToLogin={() => setShowRecover(false)} />
      ) : (
        <div className="w-full max-w-md space-y-4">
          {needsAdminBootstrap && (
            <div className="rounded-2xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900 shadow-xs">
              <p className="font-bold">Configuración inicial del sistema</p>
              <p className="mt-1 text-xs text-teal-800">
                Aún no hay un Administrador registrado en Neon. Créalo ahora
                para gestionar roles, usuarios y adopciones.
              </p>
              <button
                type="button"
                onClick={() => setModalConfig({ isOpen: true, mode: "admin" })}
                className="mt-3 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-800"
              >
                Crear primer Administrador
              </button>
            </div>
          )}

          <div className="rounded-3xl border border-stone-200 bg-white p-8 shadow-lg">
            <div className="text-center">
              <span className="inline-block rounded-full bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-700 uppercase">
                Acceso al sistema
              </span>
              <h1 className="mt-3 text-2xl font-extrabold text-stone-900 sm:text-3xl">
                Iniciar sesión
              </h1>
              <p className="mt-2 text-sm text-stone-600">
                Ingresa tus datos para gestionar adopciones o acceder al panel.
              </p>
            </div>

            <form
              onSubmit={handleLoginSubmit}
              noValidate
              className="mt-6 space-y-5"
            >
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-sm font-semibold text-stone-700"
                >
                  Correo electrónico
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={handleEmailChange}
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, email: true }))
                  }
                  maxLength={FIELD_LIMITS.email.max}
                  placeholder="correo@ejemplo.com"
                  autoComplete="email"
                  className={`mt-1.5 w-full rounded-xl border px-4 py-2.5 text-sm text-stone-900 transition focus:ring-2 focus:outline-none ${getFieldStatusClasses(
                    email,
                    errors.email,
                    touched.email
                  )}`}
                />
                {errors.email && (touched.email || email) && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    {errors.email}
                  </p>
                )}
                {!errors.email && email && (
                  <p className="mt-1.5 text-xs font-medium text-emerald-600">
                    ✓ Correo electrónico válido
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-sm font-semibold text-stone-700"
                >
                  Contraseña
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={handlePasswordChange}
                    onBlur={() =>
                      setTouched((prev) => ({ ...prev, password: true }))
                    }
                    maxLength={FIELD_LIMITS.password.max}
                    placeholder="Ingresa tu contraseña"
                    autoComplete="current-password"
                    className={`w-full rounded-xl border px-4 py-2.5 pr-16 text-sm text-stone-900 transition focus:ring-2 focus:outline-none ${getFieldStatusClasses(
                      password,
                      errors.password,
                      touched.password
                    )}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-3 my-auto text-xs font-semibold text-stone-500 hover:text-stone-800"
                  >
                    {showPassword ? "Ocultar" : "Ver"}
                  </button>
                </div>
                {errors.password && (touched.password || password) && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    {errors.password}
                  </p>
                )}
                {!errors.password && password && (
                  <p className="mt-1.5 text-xs font-medium text-emerald-600">
                    ✓ Longitud de contraseña válida
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <label className="flex items-center gap-2 text-stone-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="h-4 w-4 rounded border-stone-300 text-amber-600 focus:ring-amber-500"
                  />
                  <span>Recordarme</span>
                </label>

                <button
                  type="button"
                  onClick={() => setShowRecover(true)}
                  className="font-semibold text-teal-700 transition hover:text-teal-800 hover:underline"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>

              {feedback.text && (
                <div
                  role="alert"
                  className={`rounded-xl border px-4 py-3 text-sm ${
                    feedback.type === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-amber-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Verificando..." : "Iniciar sesión"}
              </button>
            </form>

            <div className="mt-6 border-t border-stone-200 pt-5 text-center text-sm text-stone-600">
              ¿Eres nuevo adoptante?{" "}
              <button
                type="button"
                onClick={() => setModalConfig({ isOpen: true, mode: "client" })}
                className="font-semibold text-amber-600 transition hover:text-amber-700 hover:underline"
              >
                Crear una cuenta
              </button>
            </div>
          </div>
        </div>
      )}

      <RegisterModal
        isOpen={modalConfig.isOpen}
        mode={modalConfig.mode}
        onClose={() => setModalConfig({ isOpen: false, mode: "client" })}
        onRegisterSuccess={handleRegisterSuccess}
      />
    </main>
  );
};

export default Login;
