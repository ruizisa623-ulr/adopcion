import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import {
  createAdoption,
  deleteAdoption,
  getAdoptions,
  getDogs,
  toggleAdoptionStatus,
  updateAdoption,
} from "../../services/adminService";
import StatusAlert from "../../components/admin/StatusAlert";
import ConfirmModal from "../../components/admin/ConfirmModal";

const AdoptionsAdmin = () => {
  const { user, hasPermission } = useAuth();
  const [adoptions, setAdoptions] = useState([]);
  const [dogs, setDogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: "", text: "" });

  const [perroId, setPerroId] = useState("");
  const [motivo, setMotivo] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const isStaff = user?.rol === "Administrador" || user?.rol === "Empleado";
  const canManage = hasPermission("adopciones:gestionar");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [adoptionsData, dogsData] = await Promise.all([
        getAdoptions(),
        getDogs(),
      ]);
      setAdoptions(adoptionsData);
      const availableDogs = dogsData.filter(
        (d) => d.activo && d.estado_adopcion === "Disponible"
      );
      setDogs(availableDogs);
      if (availableDogs.length > 0) {
        setPerroId((prev) => prev || String(availableDogs[0].id));
      }
    } catch (err) {
      setAlert({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (event) => {
    event.preventDefault();
    if (!perroId) return;
    setSaving(true);
    setAlert({ type: "", text: "" });
    try {
      await createAdoption({ perro_id: Number(perroId), motivo });
      setMotivo("");
      setAlert({
        type: "success",
        text: "Solicitud de adopción registrada correctamente.",
      });
      await loadData();
    } catch (err) {
      setAlert({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleStatusUpdate = async (item, newState) => {
    try {
      await updateAdoption(item.id, {
        estado: newState,
        activo: item.activo,
      });
      setAlert({
        type: "success",
        text: `Solicitud #${item.id} actualizada a "${newState}".`,
      });
      await loadData();
    } catch (err) {
      setAlert({ type: "error", text: err.message });
    }
  };

  const handleToggleActive = async (item) => {
    try {
      await toggleAdoptionStatus(item.id, !item.activo);
      setAlert({
        type: "success",
        text: `Solicitud #${item.id} marcada como ${
          !item.activo ? "activa" : "inactiva"
        }.`,
      });
      await loadData();
    } catch (err) {
      setAlert({ type: "error", text: err.message });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdoption(deleteTarget.id);
      setAlert({
        type: "success",
        text: `Solicitud #${deleteTarget.id} eliminada.`,
      });
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      setAlert({ type: "error", text: err.message });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-stone-900">
          Solicitudes de adopción
        </h1>
        <p className="text-sm text-stone-600">
          {isStaff
            ? "Gestiona las postulaciones de adopciones y actualiza su estado."
            : "Postúlate para adoptar un perro y consulta el estado de tus solicitudes."}
        </p>
      </div>

      <StatusAlert
        alert={alert}
        onClose={() => setAlert({ type: "", text: "" })}
      />

      {canManage && dogs.length > 0 && (
        <form
          onSubmit={handleCreate}
          className="mb-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4"
        >
          <h2 className="text-base font-bold text-stone-900">
            Nueva solicitud de adopción
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Perro disponible
              </label>
              <select
                value={perroId}
                onChange={(e) => setPerroId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              >
                {dogs.map((dog) => (
                  <option key={dog.id} value={dog.id}>
                    {dog.nombre} ({dog.raza})
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-stone-700">
                Motivo y condiciones del hogar (mínimo 10 caracteres)
              </label>
              <input
                required
                minLength={10}
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                placeholder="Cuéntanos sobre tu hogar y experiencia con perros..."
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
            >
              {saving ? "Enviando..." : "Enviar solicitud"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
        <table className="min-w-full divide-y divide-stone-200 text-sm">
          <thead className="bg-stone-50 text-left text-xs font-semibold text-stone-600 uppercase">
            <tr>
              <th className="px-4 py-3">Adoptante</th>
              <th className="px-4 py-3">Perro</th>
              <th className="px-4 py-3">Motivo</th>
              <th className="px-4 py-3">Proceso</th>
              <th className="px-4 py-3">Estado</th>
              {canManage && <th className="px-4 py-3 text-right">Acciones</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-stone-500">
                  Cargando solicitudes...
                </td>
              </tr>
            ) : adoptions.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-stone-500">
                  No hay solicitudes registradas.
                </td>
              </tr>
            ) : (
              adoptions.map((item) => (
                <tr key={item.id} className="hover:bg-stone-50/70">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-stone-900">
                      {item.cliente_nombre}
                    </p>
                    <p className="text-xs text-stone-500">
                      {item.cliente_email}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-medium text-stone-800">
                    {item.perro_nombre}
                  </td>
                  <td className="px-4 py-3 max-w-xs text-xs text-stone-600">
                    {item.motivo}
                  </td>
                  <td className="px-4 py-3">
                    {isStaff ? (
                      <select
                        value={item.estado}
                        onChange={(e) =>
                          handleStatusUpdate(item, e.target.value)
                        }
                        className="rounded-lg border border-stone-300 px-2 py-1 text-xs font-semibold"
                      >
                        <option value="Pendiente">Pendiente</option>
                        <option value="En revisión">En revisión</option>
                        <option value="Aprobada">Aprobada</option>
                        <option value="Rechazada">Rechazada</option>
                      </select>
                    ) : (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        {item.estado}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        item.activo
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-stone-200 text-stone-600"
                      }`}
                    >
                      {item.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  {canManage && (
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      {isStaff && (
                        <button
                          type="button"
                          onClick={() => handleToggleActive(item)}
                          className="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                        >
                          {item.activo ? "Desactivar" : "Activar"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        Eliminar
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        message={`¿Seguro que deseas eliminar la solicitud de adopción #${deleteTarget?.id}?`}
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default AdoptionsAdmin;
