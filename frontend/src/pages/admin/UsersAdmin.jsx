import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import {
  createUser,
  deleteUser,
  getRoles,
  getUsers,
  toggleUserStatus,
  updateUser,
} from "../../services/adminService";
import {
  FIELD_LIMITS,
  sanitizeInputByField,
  getPasswordChecks,
} from "../../utils/validators";
import StatusAlert from "../../components/admin/StatusAlert";
import ConfirmModal from "../../components/admin/ConfirmModal";

const EMPTY_USER = {
  nombre: "",
  apellido: "",
  tipo_documento: "CC",
  numero_documento: "",
  direccion: "",
  telefono: "",
  email: "",
  rol_id: "",
  password: "",
  activo: true,
};

const UsersAdmin = () => {
  const { user: currentUser, hasPermission } = useAuth();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: "", text: "" });
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_USER);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const canCreate = hasPermission("usuarios:crear");
  const canEdit = hasPermission("usuarios:editar");
  const canDelete = hasPermission("usuarios:eliminar");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [usersData, rolesData] = await Promise.all([
        getUsers(),
        getRoles(),
      ]);
      setUsers(usersData);
      setRoles(rolesData);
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
    setForm({
      ...EMPTY_USER,
      rol_id: roles[0] ? String(roles[0].id) : "",
    });
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      nombre: item.nombre,
      apellido: item.apellido,
      tipo_documento: item.tipo_documento,
      numero_documento: item.numero_documento,
      direccion: item.direccion,
      telefono: item.telefono,
      email: item.email,
      rol_id: String(item.rol_id),
      password: "",
      activo: item.activo,
    });
    setFormOpen(true);
  };

  const handleField = (name, value) => {
    const mapName = name === "numero_documento" ? "numeroDocumento" : name;
    const sanitized = sanitizeInputByField(mapName, value, form.tipo_documento);
    setForm((prev) => ({ ...prev, [name]: sanitized }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setAlert({ type: "", text: "" });

    if (!editingId || form.password) {
      const failed = getPasswordChecks(
        form.password,
        form.nombre,
        form.apellido
      ).find((check) => !check.valid);
      if (failed) {
        setAlert({
          type: "error",
          text: `Contraseña inválida: falta cumplir "${failed.label.toLowerCase()}".`,
        });
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        rol_id: Number(form.rol_id),
      };
      if (editingId && !payload.password) {
        delete payload.password;
      }

      if (editingId) {
        await updateUser(editingId, payload);
        setAlert({
          type: "success",
          text: "Usuario actualizado correctamente.",
        });
      } else {
        await createUser(payload);
        setAlert({
          type: "success",
          text: "Usuario creado correctamente.",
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

  const handleToggle = async (item) => {
    try {
      await toggleUserStatus(item.id, !item.activo);
      setAlert({
        type: "success",
        text: `Usuario ${item.email} marcado como ${
          !item.activo ? "activo" : "inactivo"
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
      await deleteUser(deleteTarget.id);
      setAlert({
        type: "success",
        text: `Usuario ${deleteTarget.email} eliminado.`,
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
            Gestión de usuarios
          </h1>
          <p className="text-sm text-stone-600">
            Administra usuarios, roles asignados y estados activos/inactivos.
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={openCreate}
            className="rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
          >
            + Nuevo usuario
          </button>
        )}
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
            {editingId ? "Editar usuario" : "Crear usuario"}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Nombre
              </label>
              <input
                required
                minLength={2}
                value={form.nombre}
                onChange={(e) => handleField("nombre", e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Apellido
              </label>
              <input
                required
                minLength={2}
                value={form.apellido}
                onChange={(e) => handleField("apellido", e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Tipo de documento
              </label>
              <select
                value={form.tipo_documento}
                onChange={(e) =>
                  setForm({ ...form, tipo_documento: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              >
                <option value="CC">CC</option>
                <option value="CE">CE</option>
                <option value="PAS">PAS</option>
                <option value="TI">TI</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Número de documento
              </label>
              <input
                required
                minLength={5}
                value={form.numero_documento}
                onChange={(e) =>
                  handleField("numero_documento", e.target.value)
                }
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Dirección
              </label>
              <input
                required
                minLength={6}
                value={form.direccion}
                onChange={(e) => handleField("direccion", e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Teléfono
              </label>
              <input
                required
                minLength={7}
                maxLength={FIELD_LIMITS.telefono.max}
                value={form.telefono}
                onChange={(e) => handleField("telefono", e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Correo electrónico
              </label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => handleField("email", e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Rol
              </label>
              <select
                required
                value={form.rol_id}
                onChange={(e) => setForm({ ...form, rol_id: e.target.value })}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                {editingId
                  ? "Nueva contraseña (opcional)"
                  : "Contraseña (mín. 10 caracteres seguros)"}
              </label>
              <input
                required={!editingId}
                type="password"
                value={form.password}
                onChange={(e) => handleField("password", e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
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

      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-xs">
        <table className="min-w-full divide-y divide-stone-200 text-sm">
          <thead className="bg-stone-50 text-left text-xs font-semibold text-stone-600 uppercase">
            <tr>
              <th className="px-4 py-3">Usuario</th>
              <th className="px-4 py-3">Documento</th>
              <th className="px-4 py-3">Rol</th>
              <th className="px-4 py-3">Estado</th>
              {(canEdit || canDelete) && (
                <th className="px-4 py-3 text-right">Acciones</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-stone-500">
                  Cargando usuarios...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-stone-500">
                  No hay usuarios registrados.
                </td>
              </tr>
            ) : (
              users.map((item) => (
                <tr key={item.id} className="hover:bg-stone-50/70">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-stone-900">
                      {item.nombre} {item.apellido}
                    </p>
                    <p className="text-xs text-stone-500">{item.email}</p>
                  </td>
                  <td className="px-4 py-3 text-stone-600">
                    {item.tipo_documento} {item.numero_documento}
                    <p className="text-xs text-stone-400">{item.telefono}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                      {item.rol_nombre}
                    </span>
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
                  {(canEdit || canDelete) && (
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      {canEdit && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                          >
                            Editar
                          </button>
                          {item.id !== currentUser?.id && (
                            <button
                              type="button"
                              onClick={() => handleToggle(item)}
                              className="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                            >
                              {item.activo ? "Desactivar" : "Activar"}
                            </button>
                          )}
                        </>
                      )}
                      {canDelete && item.id !== currentUser?.id && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          Eliminar
                        </button>
                      )}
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
        message={`¿Seguro que deseas eliminar al usuario "${deleteTarget?.email}"?`}
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default UsersAdmin;
