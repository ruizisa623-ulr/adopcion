import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import {
  createDog,
  deleteDog,
  getDogs,
  toggleDogStatus,
  updateDog,
  uploadDogImage,
} from "../../services/adminService";
import StatusAlert from "../../components/admin/StatusAlert";
import ConfirmModal from "../../components/admin/ConfirmModal";
import { DOG_GALLERY, resolveDogImage } from "../../utils/dogImages";

const EMPTY_DOG = {
  nombre: "",
  raza: "",
  edad_aprox: "",
  tamano: "Mediano",
  sexo: "Macho",
  estado_salud: "",
  descripcion: "",
  estado_adopcion: "Disponible",
  imagen_url: "imagen1.jpg",
  activo: true,
};

const DogsAdmin = () => {
  const { hasPermission } = useAuth();
  const [dogs, setDogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: "", text: "" });
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_DOG);
  const [photoSource, setPhotoSource] = useState("gallery");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const canCreate = hasPermission("perros:crear");
  const canEdit = hasPermission("perros:editar");
  const canDelete = hasPermission("perros:eliminar");

  const loadDogs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getDogs();
      setDogs(data);
    } catch (err) {
      setAlert({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDogs();
  }, [loadDogs]);

  const detectPhotoSource = (url) => {
    if (!url) return "gallery";
    if (DOG_GALLERY.some((g) => g.key === url)) return "gallery";
    if (url.startsWith("/uploads/")) return "upload";
    return "url";
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_DOG);
    setPhotoSource("gallery");
    setFormOpen(true);
  };

  const openEdit = (dog) => {
    const imgUrl = dog.imagen_url || "imagen1.jpg";
    setEditingId(dog.id);
    setForm({
      nombre: dog.nombre,
      raza: dog.raza,
      edad_aprox: dog.edad_aprox,
      tamano: dog.tamano,
      sexo: dog.sexo,
      estado_salud: dog.estado_salud,
      descripcion: dog.descripcion,
      estado_adopcion: dog.estado_adopcion,
      imagen_url: imgUrl,
      activo: dog.activo,
    });
    setPhotoSource(detectPhotoSource(imgUrl));
    setFormOpen(true);
  };

  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setAlert({
        type: "error",
        text: "Solo se permiten imágenes PNG, JPG o WEBP.",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setAlert({
        type: "error",
        text: "La imagen no debe superar los 5 MB.",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      setUploadingPhoto(true);
      setAlert({ type: "", text: "" });
      try {
        const res = await uploadDogImage({
          filename: file.name,
          data_url: String(reader.result),
        });
        setForm((prev) => ({ ...prev, imagen_url: res.imagen_url }));
        setAlert({
          type: "success",
          text: "Foto subida correctamente. Presiona Guardar para aplicarla.",
        });
      } catch (err) {
        setAlert({ type: "error", text: err.message });
      } finally {
        setUploadingPhoto(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setAlert({ type: "", text: "" });

    try {
      if (editingId) {
        await updateDog(editingId, form);
        setAlert({
          type: "success",
          text: "Perro actualizado correctamente.",
        });
      } else {
        await createDog(form);
        setAlert({
          type: "success",
          text: "Perro registrado correctamente.",
        });
      }
      setFormOpen(false);
      await loadDogs();
    } catch (err) {
      setAlert({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (dog) => {
    try {
      await toggleDogStatus(dog.id, !dog.activo);
      setAlert({
        type: "success",
        text: `Registro de ${dog.nombre} marcado como ${
          !dog.activo ? "activo" : "inactivo"
        }.`,
      });
      await loadDogs();
    } catch (err) {
      setAlert({ type: "error", text: err.message });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteDog(deleteTarget.id);
      setAlert({
        type: "success",
        text: `Se eliminó el registro de ${deleteTarget.nombre}.`,
      });
      setDeleteTarget(null);
      await loadDogs();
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
            Perros en adopción
          </h1>
          <p className="text-sm text-stone-600">
            Consulta, registra, sube fotos y administra los perros del refugio.
          </p>
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={openCreate}
            className="rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-700"
          >
            + Registrar perro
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
          className="mb-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-stone-900">
              {editingId ? "Editar perro" : "Nuevo perro en adopción"}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-sm font-semibold text-stone-500 hover:text-stone-800"
            >
              Cerrar
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Nombre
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
                Raza
              </label>
              <input
                required
                minLength={2}
                value={form.raza}
                onChange={(e) => setForm({ ...form, raza: e.target.value })}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Edad aproximada
              </label>
              <input
                required
                minLength={2}
                placeholder="Ej. 1 año"
                value={form.edad_aprox}
                onChange={(e) =>
                  setForm({ ...form, edad_aprox: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Tamaño
              </label>
              <select
                value={form.tamano}
                onChange={(e) => setForm({ ...form, tamano: e.target.value })}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              >
                <option value="Pequeño">Pequeño</option>
                <option value="Mediano">Mediano</option>
                <option value="Grande">Grande</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Sexo
              </label>
              <select
                value={form.sexo}
                onChange={(e) => setForm({ ...form, sexo: e.target.value })}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              >
                <option value="Macho">Macho</option>
                <option value="Hembra">Hembra</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">
                Estado de adopción
              </label>
              <select
                value={form.estado_adopcion}
                onChange={(e) =>
                  setForm({ ...form, estado_adopcion: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              >
                <option value="Disponible">Disponible</option>
                <option value="En proceso">En proceso</option>
                <option value="Adoptado">Adoptado</option>
              </select>
            </div>
          </div>

          {/* Selector flexible de foto: Subir archivo, Galería o URL */}
          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-stone-700 uppercase">
                Foto del perro
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setPhotoSource("upload")}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    photoSource === "upload"
                      ? "bg-amber-600 text-white"
                      : "bg-white text-stone-700 border border-stone-200"
                  }`}
                >
                  Subir desde tu PC
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPhotoSource("gallery");
                    if (!DOG_GALLERY.some((g) => g.key === form.imagen_url)) {
                      setForm((prev) => ({ ...prev, imagen_url: "imagen1.jpg" }));
                    }
                  }}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    photoSource === "gallery"
                      ? "bg-amber-600 text-white"
                      : "bg-white text-stone-700 border border-stone-200"
                  }`}
                >
                  Elegir de galería
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoSource("url")}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    photoSource === "url"
                      ? "bg-amber-600 text-white"
                      : "bg-white text-stone-700 border border-stone-200"
                  }`}
                >
                  Pegar URL
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex-1">
                {photoSource === "upload" && (
                  <div>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleFileUpload}
                      disabled={uploadingPhoto}
                      className="block w-full text-xs text-stone-600 file:mr-3 file:rounded-xl file:border-0 file:bg-amber-100 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-amber-800 hover:file:bg-amber-200"
                    />
                    <p className="mt-1.5 text-[11px] text-stone-500">
                      {uploadingPhoto
                        ? "Subiendo foto al servidor..."
                        : "Formatos: JPG, PNG o WEBP (máximo 5 MB)."}
                    </p>
                  </div>
                )}

                {photoSource === "gallery" && (
                  <select
                    value={form.imagen_url}
                    onChange={(e) =>
                      setForm({ ...form, imagen_url: e.target.value })
                    }
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  >
                    {DOG_GALLERY.map((img) => (
                      <option key={img.key} value={img.key}>
                        {img.key} — {img.title}
                      </option>
                    ))}
                  </select>
                )}

                {photoSource === "url" && (
                  <input
                    type="url"
                    placeholder="https://ejemplo.com/foto-perro.jpg"
                    value={form.imagen_url}
                    onChange={(e) =>
                      setForm({ ...form, imagen_url: e.target.value })
                    }
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  />
                )}
              </div>

              <img
                src={resolveDogImage(form.imagen_url)}
                alt="Vista previa del perro"
                className="h-20 w-28 shrink-0 rounded-xl border border-stone-200 object-cover bg-white shadow-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Estado de salud
            </label>
            <input
              required
              minLength={3}
              value={form.estado_salud}
              onChange={(e) =>
                setForm({ ...form, estado_salud: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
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
              disabled={saving || uploadingPhoto}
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
              <th className="px-4 py-3">Foto</th>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">Raza / Edad</th>
              <th className="px-4 py-3">Tamaño / Sexo</th>
              <th className="px-4 py-3">Adopción</th>
              <th className="px-4 py-3">Estado</th>
              {(canEdit || canDelete) && (
                <th className="px-4 py-3 text-right">Acciones</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-stone-500">
                  Cargando perros...
                </td>
              </tr>
            ) : dogs.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-stone-500">
                  No hay perros registrados.
                </td>
              </tr>
            ) : (
              dogs.map((dog, index) => (
                <tr key={dog.id} className="hover:bg-stone-50/70">
                  <td className="px-4 py-3">
                    <img
                      src={resolveDogImage(
                        dog.imagen_url,
                        dog.id ? dog.id - 1 : index
                      )}
                      alt={dog.nombre}
                      className="h-12 w-16 rounded-xl object-cover border border-stone-200"
                    />
                  </td>
                  <td className="px-4 py-3 font-semibold text-stone-900">
                    {dog.nombre}
                    <p className="text-xs font-normal text-stone-500">
                      {dog.estado_salud}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-stone-600">
                    {dog.raza} · {dog.edad_aprox}
                  </td>
                  <td className="px-4 py-3 text-stone-600">
                    {dog.tamano} · {dog.sexo}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      {dog.estado_adopcion}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        dog.activo
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-stone-200 text-stone-600"
                      }`}
                    >
                      {dog.activo ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  {(canEdit || canDelete) && (
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      {canEdit && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEdit(dog)}
                            className="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(dog)}
                            className="rounded-lg border border-stone-200 px-2.5 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                          >
                            {dog.activo ? "Desactivar" : "Activar"}
                          </button>
                        </>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(dog)}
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
        message={`¿Seguro que deseas eliminar el registro de "${deleteTarget?.nombre}"? Esta acción no se puede deshacer.`}
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default DogsAdmin;
