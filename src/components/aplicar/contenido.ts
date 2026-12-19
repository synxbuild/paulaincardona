// Textos de /aplicar-roadmap: la página del regalo, el roadmap 2027 personalizado. El programa se vende en
// /aplicar (venta.ts). Acá también viven los números de WhatsApp y a dónde va cada camino.
// Lo que está entre [corchetes] todavía falta confirmar: en la página se ve resaltado en amarillo.
// Trato de «vos» y voz de Paula en primera persona, como en el registro.

import type { Closer } from "@/components/equipo/contenido";
import type { Destino } from "./cookie";
import { PREGUNTAS_ROADMAP, type Camino } from "./preguntas";

export const CIERRE_APLICACIONES = "23 de diciembre";

export const BOTON = "Quiero mi roadmap 2027";

export const FRANJA = "Tu roadmap 2027 ✦ De regalo";

export const ENCABEZADO = {
  antetitulo: "Un regalo de Paula",
  // «2027» va resaltado en bordó.
  titulo: "Tu roadmap 2027 personalizado",
  bajada:
    "Contame en qué momento estás y te mando por mail tu roadmap: por dónde empezar, qué soltar primero y cómo llevar a tu vida lo que viste en la masterclass.",
  /** Debajo del botón, en el inicio y en el cierre. */
  sellos: ["Te lleva unos 4 minutos", "De regalo, te llega por mail"],
  anotacion: "tu regalo te espera",
};

export const PROBLEMA = {
  titulo: "Saber qué hacer no alcanza",
  subtitulo: "lo difícil es sostenerlo",
  dolores: [
    "Terminás un curso con todo claro… y a las dos semanas volviste a lo de siempre.",
    "Enero arranca con energía. En marzo ya nadie se acuerda de la lista.",
    "Sabés que tenés que soltar el control, pero en el día a día la ansiedad gana.",
    "Cuando estás sola, la frecuencia se cae y no tenés a quién preguntarle.",
  ],
  remate: "No te falta información. Te falta acompañamiento.",
};

export const ROADMAP = {
  antetitulo: "Tu regalo",
  titulo: "Tu roadmap 2027 personalizado",
  texto:
    "Con tus respuestas armamos tu roadmap: por dónde empezar, qué soltar primero y cómo encarnar a la mujer que manifiesta tu 2027. Es tuyo, decidas lo que decidas después.",
  etiqueta: "Hecho para vos",
  areas: [
    { titulo: "Dinero", texto: "tus ingresos y tu vocación" },
    { titulo: "Amor", texto: "pareja, familia y vos" },
    { titulo: "Salud", texto: "tu mente, tu energía y tu cuerpo" },
  ],
};

/** Bajo el nombre de Paula, en «Quién es Paula» (en el registro dice «y si no me conocés…»). */
export const PAULA_SUBTITULO = "quien te hace este regalo";

export const PASOS = {
  antetitulo: "Cómo funciona",
  titulo: "Tres pasos, y es tuyo",
  items: [
    { titulo: "Contestás unas preguntas", texto: `Son ${PREGUNTAS_ROADMAP.length}, sobre tu momento y lo que querés para 2027. Te lleva unos 4 minutos.` },
    { titulo: "Recibís tu roadmap", texto: "Te llega por mail: qué te está frenando, qué soltar y tu plan de enero a marzo." },
    { titulo: "Lo vivís en tu día a día", texto: "Lo abrís cuando quieras desde tu celular, con una práctica diaria para sostenerlo." },
  ],
};

export const CIERRE = {
  titulo: "Tu 2027 no se manifiesta en una noche",
  subtitulo: "se construye, y no tenés que hacerlo sola",
};

/** Lo que dice el formulario paso a paso. Sin «trato» no se pregunta: se deduce del nombre. */
export type TextosFormulario = { progreso: string; tituloDatos: string; ayudaDatos: string; trato?: string; enviar: string; enviando: string };

export const MODAL = {
  manuscrita: "tu 2027 empieza acá",
  titulo: "Contame y recibí tu roadmap",
  progreso: "Pregunta",
  tituloDatos: "¿A dónde te mandamos tu roadmap?",
  ayudaDatos: "Tu roadmap te llega a este mail.",
  trato: "En tu roadmap te hablamos en",
  enviar: "Quiero mi roadmap",
  enviando: "Preparando tu roadmap…",
};

/** Cuánto tarda el mail del roadmap. Es la espera de la automatización: docs/mailerlite-roadmap.md. */
const ESPERA_ROADMAP = "en unos 10 minutos";

/** Dónde está el roadmap: se lee en /aplicar-roadmap/enviada, apenas termina el formulario. */
export const AVISO_MAIL = {
  titulo: `Tu roadmap 2027 te llega por mail ${ESPERA_ROADMAP}`,
  texto: "Ahí está tu acceso personal. Si no lo ves en tu bandeja de entrada, revisá Promociones y Spam.",
};

/** Después de pedir el roadmap (/aplicar-roadmap/enviada): no hay nada más que hacer, solo esperar el mail. */
export const ENVIADA = {
  franja: "Listo ✦ Tu roadmap está en camino",
  antetitulo: "Ya tenemos tus respuestas",
  titulo: "¡Tu regalo está en camino!",
  manuscrita: "tu roadmap ya se está armando",
  texto: "No tenés que hacer nada más.",
};

/**
 * WhatsApp del equipo: de quién es y el número (solo números, con código de país, sin +). Ejemplo: "5491112345678".
 * Las aplicaciones se reparten parejo entre todos, y cada persona cae siempre en el mismo número. Si WhatsApp bloquea una línea, borrarla de acá: solo su gente pasa a otro
 * número. Al sumar uno nuevo pasa lo mismo: nadie cambia entre los que ya estaban.
 */
export const WHATSAPP_EQUIPO: { closer: Closer; numero: string }[] = [
  { closer: "fran", numero: "5493472498287" },
  { closer: "ismael", numero: "34653234641" },
  { closer: "dani", numero: "5493416945202" },
];

/** La opción que le toca a un código, o "" si no hay ninguna: gana la de mayor peso para ese código. Reparte parejo. */
export function repartir(opciones: string[], codigo: string): string {
  return opciones.reduce((mejor, opcion) => (mejor && peso(codigo + mejor) >= peso(codigo + opcion) ? mejor : opcion), "");
}

/** Un número al azar, pero siempre el mismo para el mismo texto (FNV-1a con mezcla final). */
function peso(texto: string): number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

/** Mensaje con el que la persona llega al WhatsApp del equipo. Su aplicación se busca en el panel por nombre o teléfono. */
const mensajeDe = (nombre: string) =>
  `Hola! Soy ${nombre}, acabo de rellenar el formulario y me gustaría saber cómo puedo acceder a la Escuela MAG 🤍`;

/** A dónde va cada camino. Llamada y alto ticket agendan igual: el equipo los distingue en el panel (/equipo). */
export const DESTINO: Record<Camino, Destino> = {
  whatsapp: "whatsapp",
  llamada: "agenda",
  "alto-ticket": "agenda",
};

/** El link del próximo paso, o "" si todavía falta el número de WhatsApp. */
export function linkDestino(destino: Destino, nombre: string, codigo: string): string {
  if (destino === "agenda") return "/agenda";
  const numero = repartir(WHATSAPP_EQUIPO.map((c) => c.numero), codigo);
  return numero ? `https://wa.me/${numero}?text=${encodeURIComponent(mensajeDe(nombre))}` : "";
}
