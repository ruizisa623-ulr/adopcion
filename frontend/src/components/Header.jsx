import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import Logo from "./Logo";
import { useAuth } from "../hooks/useAuth";

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  const navLinkClass = ({ isActive }) =>
    `block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? "bg-amber-50 text-amber-700 font-semibold"
        : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
    }`;

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-stone-200/80 bg-white/95 backdrop-blur-md shadow-xs">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" onClick={closeMenu} className="focus:outline-none">
          <Logo />
        </Link>

        {/* Menú escritorio */}
        <div className="hidden md:flex items-center gap-2">
          <NavLink to="/" end className={navLinkClass}>
            Inicio
          </NavLink>
          <NavLink to="/adopta" className={navLinkClass}>
            Adopta
          </NavLink>
          <NavLink to="/nosotros" className={navLinkClass}>
            ¿Quiénes somos?
          </NavLink>
          <NavLink to="/contacto" className={navLinkClass}>
            Contacto
          </NavLink>
          <Link
            to={isAuthenticated ? "/admin" : "/login"}
            className="ml-3 inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
          >
            {isAuthenticated ? "Ir al Panel" : "Iniciar sesión"}
          </Link>
        </div>

        {/* Botón hamburguesa móvil */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Mostrar menú de navegación"
          className="inline-flex items-center justify-center rounded-xl border border-stone-200 p-2 text-stone-700 transition hover:bg-stone-100 md:hidden"
        >
          {menuOpen ? (
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          )}
        </button>
      </nav>

      {/* Menú desplegable móvil */}
      {menuOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-3 space-y-1 md:hidden">
          <NavLink to="/" end className={navLinkClass} onClick={closeMenu}>
            Inicio
          </NavLink>
          <NavLink to="/adopta" className={navLinkClass} onClick={closeMenu}>
            Adopta
          </NavLink>
          <NavLink to="/nosotros" className={navLinkClass} onClick={closeMenu}>
            ¿Quiénes somos?
          </NavLink>
          <NavLink to="/contacto" className={navLinkClass} onClick={closeMenu}>
            Contacto
          </NavLink>
          <Link
            to={isAuthenticated ? "/admin" : "/login"}
            onClick={closeMenu}
            className="mt-2 block w-full rounded-xl bg-amber-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-amber-700"
          >
            {isAuthenticated ? "Ir al Panel" : "Iniciar sesión"}
          </Link>
        </div>
      )}
    </header>
  );
};

export default Header;
