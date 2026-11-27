import imagen1 from "../assets/images/imagen1.jpg";
import imagen2 from "../assets/images/imagen2.jpg";
import imagen3 from "../assets/images/imagen3.jpg";
import imagen4 from "../assets/images/imagen4.jpg";
import imagen5 from "../assets/images/imagen5.jpg";
import imagen6 from "../assets/images/imagen6.jpg";
import imagen7 from "../assets/images/imagen7.jpg";
import imagen8 from "../assets/images/imagen8.jpg";
import imagen9 from "../assets/images/imagen9.jpg";
import imagen10 from "../assets/images/imagen10.jpg";

export const DOG_GALLERY = [
  {
    id: 1,
    key: "imagen1.jpg",
    image: imagen1,
    title: "Cachorros en busca de hogar",
    description:
      "Pequeños llenos de energía y ternura listos para crecer junto a tu familia.",
  },
  {
    id: 2,
    key: "imagen2.jpg",
    image: imagen2,
    title: "Perros jóvenes y activos",
    description:
      "Compañeros ideales para caminatas, juegos al aire libre y aventuras diarias.",
  },
  {
    id: 3,
    key: "imagen3.jpg",
    image: imagen3,
    title: "Perros adultos tranquilos",
    description:
      "Nobles, cariñosos y equilibrados, perfectos para hogares serenos.",
  },
  {
    id: 4,
    key: "imagen4.jpg",
    image: imagen4,
    title: "Abuelitos adorables",
    description:
      "Perros mayores que merecen pasar sus años dorados rodeados de cariño.",
  },
  {
    id: 5,
    key: "imagen5.jpg",
    image: imagen5,
    title: "Rescate y rehabilitación",
    description:
      "Brindamos atención veterinaria y recuperación antes de cada adopción.",
  },
  {
    id: 6,
    key: "imagen6.jpg",
    image: imagen6,
    title: "Vacunación y esterilización",
    description:
      "Todos nuestros perros se entregan con esquema de salud al día.",
  },
  {
    id: 7,
    key: "imagen7.jpg",
    image: imagen7,
    title: "Socialización y cuidado",
    description:
      "Trabajamos en su bienestar físico y emocional para una adaptación feliz.",
  },
  {
    id: 8,
    key: "imagen8.jpg",
    image: imagen8,
    title: "Adopción responsable",
    description:
      "Acompañamos a cada familia para asegurar una convivencia armoniosa.",
  },
  {
    id: 9,
    key: "imagen9.jpg",
    image: imagen9,
    title: "Hogares de paso",
    description:
      "Familias temporales que cuidan con amor mientras llega su hogar definitivo.",
  },
  {
    id: 10,
    key: "imagen10.jpg",
    image: imagen10,
    title: "Historias con final feliz",
    description:
      "Cientos de perros rescatados hoy disfrutan de una nueva vida en familia.",
  },
];

export const resolveDogImage = (imagenUrl, fallbackIndex = 0) => {
  if (imagenUrl) {
    const localMatch = DOG_GALLERY.find((item) => item.key === imagenUrl);
    if (localMatch) return localMatch.image;
    if (
      imagenUrl.startsWith("http://") ||
      imagenUrl.startsWith("https://") ||
      imagenUrl.startsWith("/")
    ) {
      return imagenUrl;
    }
  }
  const safeIndex = Math.abs(fallbackIndex) % DOG_GALLERY.length;
  return DOG_GALLERY[safeIndex].image;
};
