// Fotos de Paula a color con grano; el blanco y negro cálido lo pone la clase .foto-viva (globals.css).
// Los originales están fuera del sitio, en «Paula Incardona/fotos-originales-paula».
import retrato from "../../../public/registro-webinar/paula-retrato.jpg";
import pausa from "../../../public/registro-webinar/paula-pausa.jpg";
import mar from "../../../public/registro-webinar/paula-mar.jpg";
import libros from "../../../public/registro-webinar/paula-libros.jpg";
import cafe from "../../../public/registro-webinar/paula-cafe.jpg";
import camisa from "../../../public/registro-webinar/paula-camisa.jpg";
import tv from "../../../public/registro-webinar/paula-tv.jpg";

export const FOTOS = {
  /** Camisa blanca, mirada a cámara: la foto principal del encabezado. */
  retrato: { src: retrato, alt: "Paula Incardona con camisa blanca, mirando a cámara" },
  /** Pañuelo en la cabeza, mirada hacia abajo: para «¿Te suena?». */
  pausa: { src: pausa, alt: "Paula Incardona apoyada en el escritorio, pensativa" },
  /** Frente al mar con su computadora: para «Quién es Paula». */
  mar: { src: mar, alt: "Paula Incardona sonriendo frente al mar, con su computadora" },
  /** Leyendo en una librería. */
  libros: { src: libros, alt: "Paula Incardona leyendo un libro en una librería" },
  /** Con un café, mirada baja. */
  cafe: { src: cafe, alt: "Paula Incardona con un café en la mano" },
  /** Camisa blanca, sentada al escritorio. */
  camisa: { src: camisa, alt: "Paula Incardona en su escritorio" },
  /** Entrevista en un programa de televisión. */
  tv: { src: tv, alt: "Paula Incardona durante una entrevista en un programa de televisión" },
};
