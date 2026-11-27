import { Link } from "react-router-dom";
import Logo from "./Logo";

const Footer = () => {
  return (
    <footer className="mt-16 bg-stone-900 text-stone-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Identidad y redes sociales */}
          <div className="space-y-4">
            <Logo variant="light" />
            <p className="text-sm leading-relaxed text-stone-400">
              Fundación dedicada al rescate, cuidado veterinario y adopción
              responsable de perros en Medellín.
            </p>
            <div>
              <h4 className="mb-3 text-xs font-semibold tracking-wider text-stone-200 uppercase">
                Síguenos en redes
              </h4>
              <div className="flex items-center gap-3">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-stone-800 text-stone-300 transition hover:bg-amber-600 hover:text-white"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                    <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z" />
                  </svg>
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-stone-800 text-stone-300 transition hover:bg-amber-600 hover:text-white"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                    <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.8A3.95 3.95 0 0 0 3.8 7.75v8.5a3.95 3.95 0 0 0 3.95 3.95h8.5a3.95 3.95 0 0 0 3.95-3.95v-8.5a3.95 3.95 0 0 0-3.95-3.95h-8.5Zm9.65 1.45a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.8A3.2 3.2 0 1 0 12 15.2 3.2 3.2 0 0 0 12 8.8Z" />
                  </svg>
                </a>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-stone-800 text-stone-300 transition hover:bg-amber-600 hover:text-white"
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                    <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.56A3.02 3.02 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3.02 3.02 0 0 0 2.12 2.14c1.88.56 9.38.56 9.38.56s7.5 0 9.38-.56a3.02 3.02 0 0 0 2.12-2.14c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Enlaces de acceso directo */}
          <div>
            <h4 className="mb-4 text-sm font-semibold tracking-wider text-white uppercase">
              Navegación
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/"
                  className="text-stone-400 transition hover:text-amber-400"
                >
                  Inicio
                </Link>
              </li>
              <li>
                <Link
                  to="/adopta"
                  className="text-stone-400 transition hover:text-amber-400"
                >
                  Perros en adopción
                </Link>
              </li>
              <li>
                <Link
                  to="/nosotros"
                  className="text-stone-400 transition hover:text-amber-400"
                >
                  ¿Quiénes somos?
                </Link>
              </li>
              <li>
                <Link
                  to="/contacto"
                  className="text-stone-400 transition hover:text-amber-400"
                >
                  Contacto
                </Link>
              </li>
              <li>
                <Link
                  to="/login"
                  className="text-stone-400 transition hover:text-amber-400"
                >
                  Iniciar sesión
                </Link>
              </li>
            </ul>
          </div>

          {/* Información de contacto */}
          <div>
            <h4 className="mb-4 text-sm font-semibold tracking-wider text-white uppercase">
              Contacto
            </h4>
            <ul className="space-y-2.5 text-sm text-stone-400">
              <li>
                <span className="font-medium text-stone-200">Correo:</span>{" "}
                adopciones@huellasdeamor.org
              </li>
              <li>
                <span className="font-medium text-stone-200">Teléfono:</span>{" "}
                +57 333 2359677
              </li>
              <li>
                <span className="font-medium text-stone-200">Dirección:</span>{" "}
                Medellín, Antioquia, Colombia
              </li>
              <li>
                <span className="font-medium text-stone-200">Horario:</span>{" "}
                Lunes a sábado, 9:00 a. m. - 5:00 p. m.
              </li>
            </ul>
          </div>

          {/* Ubicación geográfica con Google Maps */}
          <div>
            <h4 className="mb-4 text-sm font-semibold tracking-wider text-white uppercase">
              Nuestra ubicación
            </h4>
            <div className="overflow-hidden rounded-xl border border-stone-700 shadow-sm">
              <iframe
                title="Ubicación de Huellas de Amor en Medellín"
                src="https://www.google.com/maps?q=Medellin,Colombia&output=embed"
                className="h-40 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>

        {/* Derechos reservados y propiedad intelectual */}
        <div className="mt-10 border-t border-stone-800 pt-6 flex flex-col items-center justify-between gap-3 text-center text-xs text-stone-400 sm:flex-row sm:text-left">
          <p>
            © 2026 Huellas de Amor. Todos los derechos reservados.
          </p>
          <p>
            Propiedad intelectual protegida · Proyecto formativo SENA React +
            Vite.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
