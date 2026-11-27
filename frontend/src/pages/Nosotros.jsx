const Nosotros = () => {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-stone-200 bg-white p-8 shadow-sm sm:p-12">
        <span className="inline-block rounded-full bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-700 uppercase">
          Nuestra fundación
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-stone-900 sm:text-4xl">
          ¿Quiénes somos?
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-stone-700">
          Somos una fundación dedicada al rescate, cuidado y adopción
          responsable de perros en situación de vulnerabilidad.
        </p>
        <p className="mt-3 text-base leading-relaxed text-stone-600">
          Nuestro propósito es brindarles atención veterinaria, refugio seguro y
          una segunda oportunidad junto a familias comprometidas con su
          bienestar y felicidad.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-xs transition hover:shadow-md">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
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
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </div>
          <h2 className="mt-5 text-2xl font-bold text-amber-700">Misión</h2>
          <p className="mt-3 leading-relaxed text-stone-600">
            Rescatar, rehabilitar y encontrar hogares amorosos y responsables para
            perros abandonados, promoviendo el respeto y la tenencia
            responsable.
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-xs transition hover:shadow-md">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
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
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
          </div>
          <h2 className="mt-5 text-2xl font-bold text-teal-700">Visión</h2>
          <p className="mt-3 leading-relaxed text-stone-600">
            Ser un refugio referente por su compromiso con el bienestar animal,
            reduciendo el abandono canino mediante la educación y la adopción
            consciente.
          </p>
        </div>
      </div>
    </main>
  );
};

export default Nosotros;
