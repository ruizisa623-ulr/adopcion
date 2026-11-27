import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import Logo from "../Logo";
import { useAuth } from "../../hooks/useAuth";

const MENU_ITEMS = [
  {
    to: "/admin",
    end: true,
    label: "Resumen",
    permission: null,
  },
  {
    to: "/admin/perros",
    label: "Perros en adopción",
    permission: "perros:leer",
  },
  {
    to: "/admin/adopciones",
    label: "Solicitudes de adopción",
    permission: "adopciones:leer",
  },
  {
    to: "/admin/servicios",
    label: "Servicios",
    permission: "servicios:gestionar",
  },
  {
    to: "/admin/usuarios",
    label: "Usuarios",
    permission: "usuarios:leer",
  },
  {
    to: "/admin/roles",
    label: "Roles y Permisos",
    permission: "roles:gestionar",
  },
];

const AdminLayout = () => {
  const { user, logout, hasPermission } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleItems = MENU_ITEMS.filter(
    (item) => !item.permission || hasPermission(item.permission)
  );

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItemClass = ({ isActive }) =>
    `flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition ${
      isActive
        ? "bg-amber-600 text-white shadow-sm"
        : "text-stone-300 hover:bg-stone-800 hover:text-white"
    }`;

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900">
      {/* Navbar fijo superior del panel */}
      <header className="fixed top-0 left-0 right-0 z-40 flex h-16 items-center justify-between border-b border-stone-200 bg-white px-4 shadow-xs sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            aria-label="Abrir menú del panel"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-100 lg:hidden"
          >
            <svg
              className="h-5 w-5"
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
          </button>

          <Link to="/admin" className="focus:outline-none">
            <Logo />
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="hidden sm:inline-flex rounded-xl border border-stone-200 px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
          >
            Ver sitio público
          </Link>

          <div className="hidden md:flex items-center gap-2 rounded-xl bg-stone-100 px-3 py-1.5">
            <div className="text-right leading-tight">
              <p className="text-xs font-bold text-stone-900">
                {user?.nombre} {user?.apellido}
              </p>
              <p className="text-[11px] font-semibold text-teal-700">
                {user?.rol}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-600"
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      {/* Fondo oscuro móvil */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-stone-900/50 lg:hidden"
        />
      )}

      {/* Sidebar fijo lateral */}
      <aside
        className={`fixed top-16 left-0 bottom-0 z-30 flex w-64 flex-col justify-between bg-stone-900 px-4 py-6 text-stone-200 transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <p className="mb-3 px-3 text-[11px] font-semibold tracking-wider text-stone-400 uppercase">
            Módulos del sistema
          </p>
          <nav className="space-y-1.5">
            {visibleItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={navItemClass}
              >
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="rounded-2xl border border-stone-800 bg-stone-800/60 p-4 text-xs">
          <p className="font-semibold text-white">Sesión activa</p>
          <p className="mt-1 truncate text-stone-300">{user?.email}</p>
          <span className="mt-2 inline-block rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
            Rol: {user?.rol}
          </span>
        </div>
      </aside>

      {/* Contenido principal */}
      <main className="pt-16 lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
