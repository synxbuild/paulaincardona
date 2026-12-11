// Fotos de Paula a color con grano; el blanco y negro cálido lo pone la clase .foto-viva (globals.css).
// Los originales están fuera del sitio, en «Paula Incardona/fotos-originales-paula».
import retrato from "../../../public/registro-webinar/paula-retrato.jpg";
import pausa from "../../../public/registro-webinar/paula-pausa.jpg";
import mar from "../../../public/registro-webinar/paula-mar.jpg";
import libros from "../../../public/registro-webinar/paula-libros.jpg";
import cafe from "../../../public/registro-webinar/paula-cafe.jpg";
import camisa from "../../../public/registro-webinar/paula-camisa.jpg";
import tv from "../../../public/registro-webinar/paula-tv.jpg";
import elefante from "../../../public/registro-webinar/paula-elefante.jpg";
import pasaporte from "../../../public/registro-webinar/paula-pasaporte.jpg";
import podcast from "../../../public/registro-webinar/paula-podcast.jpg";
import pareja from "../../../public/registro-webinar/paula-pareja.jpg";
import playa from "../../../public/registro-webinar/paula-playa.jpg";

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
  // Tablero del encabezado: el pasaporte es un recorte; las demás aparecen cuando cae cada recorte (lo que llegó al soltar).
  /** Riéndose con un elefante, de viaje. */
  elefante: { src: elefante, alt: "Paula Incardona riéndose junto a un elefante, de viaje" },
  /** Pasaporte y pases de abordar Ezeiza–Ámsterdam frente a la pista. */
  pasaporte: { src: pasaporte, alt: "Pasaporte argentino y pases de abordar de Ezeiza a Ámsterdam, frente a la pista del aeropuerto" },
  /** En su estudio de podcast, con las placas de YouTube y los cuadros de dólares. */
  podcast: { src: podcast, alt: "Paula Incardona en su estudio, con sus placas de YouTube y cuadros de billetes de dólar" },
  /** Con su pareja, junto a una pileta rodeada de palmeras. */
  /** Selfie con su pareja en la playa. */
  playa: { src: playa, alt: "Paula Incardona y su pareja sonriendo en la playa" },
  pareja: { src: pareja, alt: "Paula Incardona y su pareja, abrazados junto a una pileta rodeada de palmeras" },
};
