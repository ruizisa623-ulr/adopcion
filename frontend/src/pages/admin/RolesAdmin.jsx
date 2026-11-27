import { useCallback, useEffect, useState } from "react";
import {
  createRole,
  deleteRole,
  getPermissions,
  getRoles,
  toggleRoleStatus,
  updateRole,
} from "../../services/adminService";
import StatusAlert from "../../components/admin/StatusAlert";
import ConfirmModal from "../../components/admin/ConfirmModal";

const EMPTY_ROLE = {
  nombre: "",
  descripcion: "",
  permiso_ids: [],
  activo: true,
};

const RolesAdmin = () => {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: "", text: "" });
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_ROLE);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [rolesData, permsData] = await Promise.all([
        getRoles(),
        getPermissions(),
      ]);
      setRoles(rolesData);
      setPermissions(permsData);
    } catch (err) {
      setAlert({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_ROLE);
    setFormOpen(true);
  };

  const openEdit = (role) => {
    setEditingId(role.id);
    setForm({
      nombre: role.nombre,
      descripcion: role.descripcion || "",
      permiso_ids: role.permisos.map((p) => p.id),
      activo: role.activo,
    });
    setFormOpen(true);
  };

  const togglePermission = (permId) => {
    setForm((prev) => {
      const exists = prev.permiso_ids.includes(permId);
      return {
        ...prev,
        permiso_ids: exists
          ? prev.permiso_ids.filter((id) => id !== permId)
          : [...prev.permiso_ids, permId],
      };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setAlert({ type: "", text: "" });
    try {
      if (editingId) {
        await updateRole(editingId, form);
        setAlert({
          type: "success",
          text: "Rol y permisos actualizados correctamente.",
        });
      } else {
        await createRole(form);
        setAlert({
          type: "success",
          text: "Rol creado correctamente.",
        });
      }
      setFormOpen(false);
      await loadData();
    } catch (err) {
      setAlert({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (role) => {
    try {
      await toggleRoleStatus(role.id, !role.activo);
      setAlert({
        type: "success",
        text: `Rol "${role.nombre}" marcado como ${
          !role.activo ? "activo" : "inactivo"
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
      await deleteRole(deleteTarget.id);
      setAlert({
        type: "success",
        text: `Rol "${deleteTarget.nombre}" eliminado.`,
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
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">
            Roles y Permisos
          </h1>
          <p className="text-sm text-stone-600">
            Configura los roles del sistema y asigna permisos por módulo.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
        >
          + Nuevo rol
        </button>
      </div>

      <StatusAlert
        alert={alert}
        onClose={() => setAlert({ type: "", text: "" })}
      />

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs space-y-5"
        >
          <h2 className="text-lg font-bold text-stone-900">
            {editingId ? "Editar rol" : "Crear rol"}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Nombre del rol
              </label>
              <input
                required
                minLength={2}
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Descripción
              </label>
              <input
                value={form.descripcion}
                onChange={(e) =>
                  setForm({ ...form, descripcion: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-stone-700 uppercase">
              Permisos asignados
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {permissions.map((perm) => (
                <label
                  key={perm.id}
                  className="flex items-start gap-2.5 rounded-xl border border-stone-200 p-3 text-xs cursor-pointer hover:bg-stone-50"
                >
                  <input
                    type="checkbox"
                    checked={form.permiso_ids.includes(perm.id)}
                    onChange={() => togglePermission(perm.id)}
                    className="mt-0.5 h-4 w-4 rounded border-stone-300 text-amber-600"
                  />
                  <span>
                    <strong className="block text-stone-900">
                      {perm.nombre}
                    </strong>
                    <span className="text-stone-500">{perm.codigo}</span>
                  </span>
                </label>
              ))}
            </div>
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

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {loading ? (
          <div className="col-span-full rounded-2xl bg-white p-8 text-center text-sm text-stone-500">
            Cargando roles...
          </div>
        ) : (
          roles.map((role) => (
            <div
              key={role.id}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-stone-900">
                    {role.nombre}
                  </h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      role.activo
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-stone-200 text-stone-600"
                    }`}
                  >
                    {role.activo ? "Activo" : "Inactivo"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-stone-600">
                  {role.descripcion || "Sin descripción"}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {role.permisos.map((perm) => (
                    <span
                      key={perm.id}
                      className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700"
                    >
                      {perm.codigo}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-stone-100 pt-4">
                <button
                  type="button"
                  onClick={() => openEdit(role)}
                  className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                >
                  Editar permisos
                </button>
                {role.nombre !== "Administrador" && (
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(role)}
                    className="rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                  >
                    {role.activo ? "Desactivar" : "Activar"}
                  </button>
                )}
                {!["Administrador", "Empleado", "Cliente"].includes(
                  role.nombre
                ) && (
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(role)}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    Eliminar
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        message={`¿Seguro que deseas eliminar el rol "${deleteTarget?.nombre}"?`}
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default RolesAdmin;
