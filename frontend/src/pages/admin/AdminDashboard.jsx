import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import {
  getAdoptions,
  getDogs,
  getServices,
  getUsers,
} from "../../services/adminService";

const AdminDashboard = () => {
  const { user, hasPermission } = useAuth();
  const [stats, setStats] = useState({
    dogs: 0,
    adoptions: 0,
    services: 0,
    users: 0,
  });

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const [dogsData, servicesData] = await Promise.all([
          getDogs(),
          getServices(),
        ]);

        let adoptionsCount = 0;
        let usersCount = 0;

        if (hasPermission("adopciones:leer")) {
          const adoptionsData = await getAdoptions();
          adoptionsCount = adoptionsData.length;
        }
        if (hasPermission("usuarios:leer")) {
          const usersData = await getUsers();
          usersCount = usersData.length;
        }

        setStats({
          dogs: dogsData.length,
          adoptions: adoptionsCount,
          services: servicesData.length,
          users: usersCount,
        });
      } catch {
        // El usuario aún puede navegar a cada módulo individualmente
      }
    };

    loadSummary();
  }, [hasPermission]);

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
        <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 uppercase">
          Panel Administrativo
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-stone-900 sm:text-3xl">
          Hola, {user?.nombre} {user?.apellido}
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Has iniciado sesión con el rol{" "}
          <strong className="text-teal-700">{user?.rol}</strong>. Desde aquí
          puedes gestionar los módulos habilitados para tus permisos.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {(user?.permisos || []).map((perm) => (
            <span
              key={perm}
              className="rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700"
            >
              {perm}
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Link
          to="/admin/perros"
          className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs transition hover:border-amber-400 hover:shadow-md"
        >
          <p className="text-xs font-semibold text-stone-500 uppercase">
            Perros registrados
          </p>
          <p className="mt-2 text-3xl font-extrabold text-amber-600">
            {stats.dogs}
          </p>
          <p className="mt-2 text-xs font-medium text-stone-600">
            Administrar catálogo →
          </p>
        </Link>

        {hasPermission("adopciones:leer") && (
          <Link
            to="/admin/adopciones"
            className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs transition hover:border-amber-400 hover:shadow-md"
          >
            <p className="text-xs font-semibold text-stone-500 uppercase">
              Solicitudes de adopción
            </p>
            <p className="mt-2 text-3xl font-extrabold text-teal-700">
              {stats.adoptions}
            </p>
            <p className="mt-2 text-xs font-medium text-stone-600">
              Revisar y gestionar →
            </p>
          </Link>
        )}

        {hasPermission("servicios:gestionar") && (
          <Link
            to="/admin/servicios"
            className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs transition hover:border-amber-400 hover:shadow-md"
          >
            <p className="text-xs font-semibold text-stone-500 uppercase">
              Servicios del refugio
            </p>
            <p className="mt-2 text-3xl font-extrabold text-stone-900">
              {stats.services}
            </p>
            <p className="mt-2 text-xs font-medium text-stone-600">
              Gestionar servicios →
            </p>
          </Link>
        )}

        {hasPermission("usuarios:leer") && (
          <Link
            to="/admin/usuarios"
            className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs transition hover:border-amber-400 hover:shadow-md"
          >
            <p className="text-xs font-semibold text-stone-500 uppercase">
              Usuarios del sistema
            </p>
            <p className="mt-2 text-3xl font-extrabold text-stone-900">
              {stats.users}
            </p>
            <p className="mt-2 text-xs font-medium text-stone-600">
              Gestionar cuentas →
            </p>
          </Link>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
