import { useCallback, useEffect, useState } from "react";
import {
  createService,
  deleteService,
  getServices,
  toggleServiceStatus,
  updateService,
} from "../../services/adminService";
import StatusAlert from "../../components/admin/StatusAlert";
import ConfirmModal from "../../components/admin/ConfirmModal";

const EMPTY_SERVICE = {
  nombre: "",
  descripcion: "",
  duracion_estimada: "",
  activo: true,
};

const ServicesAdmin = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: "", text: "" });
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_SERVICE);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadServices = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getServices();
      setServices(data);
    } catch (err) {
      setAlert({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_SERVICE);
    setFormOpen(true);
  };

  const openEdit = (service) => {
    setEditingId(service.id);
    setForm({
      nombre: service.nombre,
      descripcion: service.descripcion,
      duracion_estimada: service.duracion_estimada || "",
      activo: service.activo,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setAlert({ type: "", text: "" });
    try {
      if (editingId) {
        await updateService(editingId, form);
        setAlert({
          type: "success",
          text: "Servicio actualizado correctamente.",
        });
      } else {
        await createService(form);
        setAlert({
          type: "success",
          text: "Servicio creado correctamente.",
        });
      }
      setFormOpen(false);
      await loadServices();
    } catch (err) {
      setAlert({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (service) => {
    try {
      await toggleServiceStatus(service.id, !service.activo);
      setAlert({
        type: "success",
        text: `Servicio "${service.nombre}" ${
          !service.activo ? "activado" : "desactivado"
        }.`,
      });
      await loadServices();
    } catch (err) {
      setAlert({ type: "error", text: err.message });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteService(deleteTarget.id);
      setAlert({
        type: "success",
        text: `Servicio "${deleteTarget.nombre}" eliminado.`,
      });
      setDeleteTarget(null);
      await loadServices();
    } catch (err) {
      setAlert({ type: "error", text: err.message });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">
            Servicios del refugio
          </h1>
          <p className="text-sm text-stone-600">
            Administra los programas y servicios de atención animal.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
        >
          + Nuevo servicio
        </button>
      </div>

      <StatusAlert
        alert={alert}
        onClose={() => setAlert({ type: "", text: "" })}
      />

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-4"
        >
          <h2 className="text-lg font-bold text-stone-900">
            {editingId ? "Editar servicio" : "Crear servicio"}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Nombre del servicio
              </label>
              <input
                required
                minLength={3}
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Duración estimada
              </label>
              <input
                value={form.duracion_estimada}
                onChange={(e) =>
                  setForm({ ...form, duracion_estimada: e.target.value })
                }
                placeholder="Ej. 1 hora"
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Descripción
            </label>
            <textarea
              required
              minLength={5}
              rows={3}
              value={form.descripcion}
              onChange={(e) =>
                setForm({ ...form, descripcion: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
            >
              {saving ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
        <table className="min-w-full divide-y divide-stone-200 text-sm">
          <thead className="bg-stone-50 text-left text-xs font-semibold text-stone-600 uppercase">
            <tr>
              <th className="px-4 py-3">Servicio</th>
              <th className="px-4 py-3">Duración</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-stone-500">
                  Cargando servicios...
                </td>
              </tr>
            ) : services.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-stone-500">
                  No hay servicios registrados.
                </td>
              </tr>
            ) : (
              services.map((service) => (
                <tr key={service.id} className="hover:bg-stone-50/70">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-stone-900">
                      {service.nombre}
                    </p>
                    <p className="text-xs text-stone-500">
                      {service.descripcion}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-stone-600">
                    {service.duracion_estimada || "No especificada"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        service.activo
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-stone-200 text-stone-600"
                      }`}
                    >
                      {service.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(service)}
                      className="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggle(service)}
                      className="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                    >
                      {service.activo ? "Desactivar" : "Activar"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(service)}
                      className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        message={`¿Seguro que deseas eliminar el servicio "${deleteTarget?.nombre}"?`}
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default ServicesAdmin;
