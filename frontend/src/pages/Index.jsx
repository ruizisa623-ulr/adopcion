import { Link } from "react-router-dom";
import Carousel from "../components/Carousel";

const Index = () => {
  return (
    <main>
      {/* Hero principal */}
      <section className="bg-gradient-to-b from-amber-50 via-stone-50 to-stone-50 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-1.5 text-xs font-semibold text-teal-800 ring-1 ring-teal-200">
            Rescate y Adopción Responsable
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-stone-900 sm:text-5xl">
            Bienvenidos a{" "}
            <span className="text-amber-600">Huellas de Amor</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-stone-600 sm:text-lg">
            Adopta un perro y transforma una vida para siempre. Brindamos
            refugio, cuidado veterinario y acompañamiento en todo el proceso de
            adopción.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/adopta"
              className="rounded-xl bg-amber-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-amber-600/20 transition hover:bg-amber-700"
            >
              Ver perros en adopción
            </Link>
            <Link
              to="/nosotros"
              className="rounded-xl border border-stone-300 bg-white px-6 py-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
            >
              Conoce nuestra labor
            </Link>
          </div>
        </div>
      </section>

      {/* Carrusel de 10 imágenes */}
      <Carousel />

      {/* Tarjetas informativas */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700 font-bold">
              01
            </div>
            <h3 className="mt-4 text-lg font-bold text-stone-900">
              Registro y perfil
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              Crea tu cuenta para postularte como familia adoptante y conocer los
              perritos disponibles.
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-100 text-teal-700 font-bold">
              02
            </div>
            <h3 className="mt-4 text-lg font-bold text-stone-900">
              Atención integral
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              Cada perro rescatado recibe valoración médica, vacunación,
              desparasitación y esterilización.
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700 font-bold">
              03
            </div>
            <h3 className="mt-4 text-lg font-bold text-stone-900">
              Acompañamiento continuo
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              Te orientamos durante los primeros días en casa para lograr una
              adaptación segura y feliz.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Index;
