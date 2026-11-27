import { useEffect, useState } from "react";
import { apiRequest } from "../services/apiClient";
import { resolveDogImage } from "../utils/dogImages";
import AdoptionRequestModal from "../components/AdoptionRequestModal";

const SIZES = ["Todos", "Pequeño", "Mediano", "Grande"];

const Adopta = () => {
  const [dogs, setDogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSize, setSelectedSize] = useState("Todos");
  const [search, setSearch] = useState("");
  const [selectedDog, setSelectedDog] = useState(null);

  useEffect(() => {
    const loadDogs = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await apiRequest("/api/perros?only_active=true", {
          method: "GET",
        });
        setDogs(data);
      } catch (err) {
        setError(
          err.message || "No se pudieron cargar los perros en adopción."
        );
      } finally {
        setLoading(false);
      }
    };

    loadDogs();
  }, []);

  const filteredDogs = dogs.filter((dog) => {
    const matchesSize =
      selectedSize === "Todos" || dog.tamano === selectedSize;
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      dog.nombre.toLowerCase().includes(term) ||
      dog.raza.toLowerCase().includes(term) ||
      dog.descripcion.toLowerCase().includes(term);
    return matchesSize && matchesSearch;
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="inline-block rounded-full bg-amber-100 px-3.5 py-1 text-xs font-semibold tracking-wide text-amber-800 uppercase">
          Catálogo de adopción
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-stone-900 sm:text-4xl">
          Perros esperando un hogar
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-stone-600 sm:text-base">
          Conoce a cada uno de nuestros rescatados. Haz clic en{" "}
          <strong className="text-amber-700">Adoptar</strong> para iniciar tu
          solicitud directamente desde aquí.
        </p>
      </div>

      {/* Filtros de búsqueda y tamaño */}
      <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {SIZES.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setSelectedSize(size)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                selectedSize === size
                  ? "bg-amber-600 text-white shadow-xs"
                  : "bg-stone-100 text-stone-700 hover:bg-stone-200"
              }`}
            >
              {size}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre o raza..."
          className="w-full rounded-xl border border-stone-300 px-4 py-2 text-sm focus:border-amber-500 focus:outline-none sm:w-72"
        />
      </div>

      {error && (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-center text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-96 animate-pulse rounded-3xl border border-stone-200 bg-stone-200/70"
            />
          ))}
        </div>
      ) : filteredDogs.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-stone-200 bg-white p-12 text-center">
          <p className="text-base font-semibold text-stone-800">
            No encontramos perros con ese filtro.
          </p>
          <p className="mt-1 text-sm text-stone-500">
            Prueba cambiando el tamaño o limpiando el buscador.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDogs.map((dog, index) => {
            const isAvailable = dog.estado_adopcion === "Disponible";
            return (
              <article
                key={dog.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative h-60 w-full overflow-hidden bg-stone-100">
                  <img
                    src={resolveDogImage(dog.imagen_url, dog.id ? dog.id - 1 : index)}
                    alt={dog.nombre}
                    className="h-full w-full object-cover transition duration-300 hover:scale-105"
                  />
                  <span
                    className={`absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-bold shadow-xs ${
                      isAvailable
                        ? "bg-emerald-500 text-white"
                        : dog.estado_adopcion === "En proceso"
                        ? "bg-amber-500 text-white"
                        : "bg-stone-700 text-white"
                    }`}
                  >
                    {dog.estado_adopcion}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="text-xl font-bold text-stone-900">
                        {dog.nombre}
                      </h2>
                      <span className="text-xs font-semibold text-teal-700">
                        {dog.edad_aprox}
                      </span>
                    </div>

                    <p className="mt-1 text-xs font-medium text-stone-500">
                      {dog.raza} · Tamaño {dog.tamano} · {dog.sexo}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-stone-600">
                      {dog.descripcion}
                    </p>

                    <p className="mt-3 rounded-xl bg-stone-50 px-3 py-2 text-xs text-stone-600">
                      <strong className="text-stone-800">Salud:</strong>{" "}
                      {dog.estado_salud}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => setSelectedDog(dog)}
                    className={`mt-5 w-full rounded-xl px-4 py-3 text-sm font-semibold transition ${
                      isAvailable
                        ? "bg-amber-600 text-white shadow-sm hover:bg-amber-700"
                        : "cursor-not-allowed bg-stone-200 text-stone-500"
                    }`}
                  >
                    {isAvailable
                      ? `Adoptar a ${dog.nombre}`
                      : `Estado: ${dog.estado_adopcion}`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <AdoptionRequestModal
        dog={selectedDog}
        onClose={() => setSelectedDog(null)}
      />
    </main>
  );
};

export default Adopta;
