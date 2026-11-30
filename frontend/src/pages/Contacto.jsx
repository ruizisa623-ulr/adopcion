const Contacto = () => {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="inline-block rounded-full bg-amber-100 px-3.5 py-1 text-xs font-semibold text-amber-800 uppercase">
          Estamos para ayudarte
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-stone-900 sm:text-4xl">
          Contáctanos
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base text-stone-600">
          ¿Quieres adoptar, ser hogar de paso o apoyar nuestro refugio?
          Escríbenos o visítanos.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
          <h2 className="text-xl font-bold text-stone-900">
            Información de contacto
          </h2>
          <div className="mt-6 space-y-5 text-sm text-stone-600">
            <div>
              <p className="font-semibold text-stone-900">Correo electrónico</p>
              <p className="mt-1">adopciones@huellasdeamor.org</p>
            </div>
            <div>
              <p className="font-semibold text-stone-900">Teléfono / WhatsApp</p>
              <a
                href="https://wa.me/573332359677"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block font-medium text-emerald-700 hover:underline"
              >
                +57 333 2359677
              </a>
            </div>
            <div>
              <p className="font-semibold text-stone-900">Dirección</p>
              <p className="mt-1">Medellín, Antioquia, Colombia</p>
            </div>
            <div>
              <p className="font-semibold text-stone-900">Horario de atención</p>
              <p className="mt-1">Lunes a sábado, de 9:00 a. m. a 5:00 p. m.</p>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          <iframe
            title="Mapa de ubicación Huellas de Amor"
            src="https://www.google.com/maps?q=Medellin,Colombia&output=embed"
            className="h-full min-h-[300px] w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </main>
  );
};

export default Contacto;
