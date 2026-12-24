// Textos de la agenda post-webinar (/agenda) y de su confirmación (/agenda-confirmada).

import type { Closer } from "@/components/equipo/contenido";

/** Un calendario de la cola de USD 500 o más. «token»: NOMBRE de la variable de entorno (Vercel) con el token personal de Calendly de ese closer. */
export type CalendarioCola = { closer: Closer; link: string; token: string };

/**
 * Cola de calendarios de USD 500 o más, EN ORDEN. Cada persona va al primero que todavía tiene horarios libres en los
 * próximos `DIAS_A_MIRAR` días; cuando se llena pasa al siguiente (si se llenan todos, al último). Se decide una vez, al
 * enviar el formulario (`calendarioDeLaCola`, src/lib/calendly.ts), y esa persona ve siempre ese calendario.
 * Sin token, o si Calendly no responde, el calendario cuenta como libre. Si la cola queda vacía, /agenda muestra GoHighLevel.
 * Cómo tiene que estar armado el evento: docs/calendly-agenda.md.
 */
export const CALENDLY: CalendarioCola[] = [
  { closer: "aldana", link: "https://calendly.com/aldanamera1/escuelamag", token: "CALENDLY_TOKEN_ALDANA" },
  // TODO: pegar el link del evento de Ismael y descomentar esta línea (y cargar CALENDLY_TOKEN_ISMAEL en Vercel).
  // { closer: "ismael", link: "https://calendly.com/…", token: "CALENDLY_TOKEN_ISMAEL" },
];

/**
 * Cuántos días hacia adelante se mira para decir que un calendario está lleno. Como mucho 7: Calendly limita el rango de
 * cada consulta y, si se pasa, responde con error y el calendario nunca figura como lleno (src/lib/calendly.ts lo recorta).
 */
export const DIAS_A_MIRAR = 7;

/**
 * Quien puede invertir menos de USD 500 (las dos primeras respuestas) ya no va al WhatsApp del equipo: desde `desde`
 * (21/12/2026, 22 h de Argentina) /aplicar la manda a /agenda con este Calendly y queda en el panel como «Llamada»,
 * asignada a este closer. Antes de esa hora sigue yendo a WhatsApp.
 */
export const CALENDLY_MENOS_500: { closer: Closer; link: string; desde: string } = {
  closer: "fran",
  link: "https://calendly.com/franmateucci54/entrevista",
  desde: "2026-12-21T22:00:00-03:00",
};

/** Cuánto dura la llamada. Tiene que ser la misma en todos los eventos de Calendly. */
export const DURACION = "45 minutos";

/** Calendario de GoHighLevel. El id del iframe es el que espera form_embed.js para ajustar el alto. */
export const CALENDARIO = {
  url: "https://api.leadconnectorhq.com/widget/booking/e6Jqoc7CoFgcvLpNT3Qm",
  idIframe: "e6Jqoc7CoFgcvLpNT3Qm_1797458890160",
  script: "https://api.leadconnectorhq.com/js/form_embed.js",
};

export const AGENDA = {
  franja: "Solo para quienes estuvieron en la masterclass ✦ Cupos limitados",
  antetitulo: `Llamada de claridad · ${DURACION}`,
  titulo: "Agendá tu llamada de claridad",
  bajada: "Un encuentro a solas con el equipo de Paula para mirar dónde estás hoy y cuál es tu próximo paso.",
  notaFoto: "te espero",
  tituloPuntos: "En esta llamada vamos a",
  puntos: [
    { titulo: "Mirar dónde estás hoy", texto: "Qué querés manifestar en 2027 y qué venís intentando hasta ahora." },
    { titulo: "Encontrar lo que te frena", texto: "Las creencias y los hábitos que hoy te alejan de eso que deseás." },
    { titulo: "Definir tu próximo paso", texto: "Te vas con claridad sobre cómo seguir, sea cual sea tu decisión." },
  ],
  tituloCalendario: "Elegí el día y el horario",
  bajadaCalendario: "El horario se muestra en tu zona horaria.",
};

export const CONFIRMADA = {
  franja: "Tu llamada de claridad está confirmada ✦ Revisá tu correo",
  antetitulo: "Llamada confirmada",
  titulo: "¡Tu llamada de claridad está confirmada! 🤍",
  gracias: "Gracias por darte este espacio para vos.",
  pasos: [
    {
      titulo: "Revisá tu correo",
      texto: "En breve recibirás un correo con los detalles de tu encuentro y el enlace para acceder a la videollamada.",
    },
    {
      titulo: `Reservate estos ${DURACION}`,
      texto: "En un lugar tranquilo, sin distracciones, para que podamos aprovechar al máximo este encuentro.",
    },
  ],
  despedida: "¡Nos vemos pronto!",
  firma: "Equipo de Paula Incardona",
};
