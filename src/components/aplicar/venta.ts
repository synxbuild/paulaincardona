// Textos de /aplicar: la aplicación al programa, para vender. Es una sola pantalla, el título y el formulario ya abierto.
// Las preguntas y cómo se califica: preguntas.ts (PREGUNTAS_PROGRAMA). El regalo, en /aplicar-roadmap: contenido.ts.

import { CIERRE_APLICACIONES, type TextosFormulario } from "./contenido";

export const PORTADA = {
  franja: `Aplicaciones abiertas hasta el ${CIERRE_APLICACIONES} ✦ Arrancamos en enero`,
  antetitulo: "Aplicá al programa",
  // «2027» va resaltado en bordó.
  titulo: "Implementemos juntas tu 2027",
  bajada: "Contestá estas preguntas y mi equipo te cuenta cuál es el mejor camino para vos.",
};

export const FORMULARIO: TextosFormulario = {
  progreso: "Pregunta",
  tituloDatos: "¿Cómo te contactamos?",
  ayudaDatos: "Mi equipo sigue con vos por acá.",
  enviar: "Enviar mi aplicación",
  enviando: "Enviando tu aplicación…",
};

/** Después de aplicar, para quien va a WhatsApp: se abre solo, y el botón queda por si no se abrió. */
export const ENVIADA = {
  franja: "Aplicación recibida ✦ Seguimos por WhatsApp",
  antetitulo: "Aplicación recibida",
  titulo: "¡Gracias por aplicar!",
  manuscrita: "seguimos por WhatsApp",
  texto: "En unos segundos te llevamos a WhatsApp para seguir con mi equipo.",
  boton: "Abrir WhatsApp",
  bajada: "Si no se abrió solo, tocá acá",
  /** Si la página se abre sin venir del formulario. */
  sinDatos: "Si ya completaste tu aplicación, no tenés que hacer nada más.",
  /** Mientras falte el número (solo se ve si no está cargado). */
  falta: "[Falta el número de WhatsApp del equipo]",
};

/** En /agenda, para quien llega directo del formulario. */
export const AVISO_AGENDA = {
  titulo: "¡Gracias por aplicar! Falta un paso",
  texto: "Elegí el día y el horario para hablar con mi equipo.",
};

/** The same notice for Instagram's gift: she asked for her roadmap and books her call in the same step. */
export const AVISO_AGENDA_ROADMAP = {
  titulo: "¡Tu roadmap está en camino! Falta un paso",
  texto: "Te llega a tu mail en unos minutos. Mientras tanto, elegí el día y el horario para hablar con mi equipo.",
};
