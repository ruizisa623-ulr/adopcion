import { useEffect, useState } from "react";
import { DOG_GALLERY } from "../utils/dogImages";

const Carousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentImage = DOG_GALLERY[currentIndex];

  const previousImage = () => {
    setCurrentIndex((previous) =>
      previous === 0 ? DOG_GALLERY.length - 1 : previous - 1
    );
  };

  const nextImage = () => {
    setCurrentIndex((previous) => (previous + 1) % DOG_GALLERY.length);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((previous) => (previous + 1) % DOG_GALLERY.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <span className="inline-block rounded-full bg-amber-100 px-3.5 py-1 text-xs font-semibold tracking-wide text-amber-800 uppercase">
          Galería de adopción
        </span>
        <h2 className="mt-3 text-2xl font-bold text-stone-900 sm:text-3xl">
          Conoce a nuestros perros en adopción
        </h2>
        <p className="mt-2 text-sm text-stone-600 sm:text-base">
          Cada uno espera una familia que le brinde amor, cuidado y un hogar
          seguro.
        </p>
      </div>

      <div className="relative h-[320px] w-full overflow-hidden rounded-2xl bg-stone-900 shadow-xl sm:h-[420px] lg:h-[500px]">
        <img
          src={currentImage.image}
          alt={currentImage.title}
          className="h-full w-full object-cover transition-all duration-500"
        />

        {/* Degradado y textos */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-6 py-6 text-white sm:px-14 sm:py-8">
          <span className="inline-block rounded-full bg-amber-500/90 px-3 py-0.5 text-xs font-semibold text-white">
            Imagen {currentIndex + 1} de {DOG_GALLERY.length}
          </span>
          <h3 className="mt-2 text-xl font-bold sm:text-3xl">
            {currentImage.title}
          </h3>
          <p className="mt-1 max-w-2xl text-xs text-stone-200 sm:text-base">
            {currentImage.description}
          </p>
        </div>

        {/* Botón anterior */}
        <button
          type="button"
          onClick={previousImage}
          aria-label="Imagen anterior"
          className="absolute top-1/2 left-3 -translate-y-1/2 flex h-11 w-10 items-center justify-center rounded-xl bg-black/45 text-xl text-white backdrop-blur-xs transition hover:bg-black/75 sm:left-4 sm:h-12 sm:w-11"
        >
          &#10094;
        </button>

        {/* Botón siguiente */}
        <button
          type="button"
          onClick={nextImage}
          aria-label="Imagen siguiente"
          className="absolute top-1/2 right-3 -translate-y-1/2 flex h-11 w-10 items-center justify-center rounded-xl bg-black/45 text-xl text-white backdrop-blur-xs transition hover:bg-black/75 sm:right-4 sm:h-12 sm:w-11"
        >
          &#10095;
        </button>
      </div>

      {/* Indicadores */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        {DOG_GALLERY.map((image, index) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setCurrentIndex(index)}
            aria-label={`Mostrar imagen ${index + 1}`}
            aria-current={currentIndex === index ? "true" : undefined}
            className={`h-3 rounded-full transition-all duration-200 ${
              currentIndex === index
                ? "w-8 bg-amber-600"
                : "w-3 bg-stone-300 hover:bg-stone-400"
            }`}
          />
        ))}
      </div>
    </section>
  );
};

export default Carousel;
