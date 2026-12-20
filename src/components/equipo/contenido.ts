// Textos y opciones del panel interno del equipo (/equipo).

import type { Camino, Temperatura } from "@/components/aplicar/preguntas";

/**
 * Quienes atienden. A quién le toca cada lead sale de los números de WhatsApp (aplicar/contenido.ts) y de los
 * calendarios (agenda/contenido.ts). Los ids quedan guardados en cada lead: no cambiarlos.
 */
export const CLOSERS = { fran: "Fran", ismael: "Ismael", dani: "Dani", aldana: "Aldana", santiago: "Santiago" } as const;
export type Closer = keyof typeof CLOSERS;

/** En qué está cada lead. Los ids son los del control «estado» de supabase/aplicaciones.sql. */
export const ESTADOS = {
  nueva: "Nuevo",
  contactada: "En conversación",
  agendada: "Llamada agendada",
  ausente: "No se presentó",
  pago: "Falta que pague",
  compro: "Compró",
  descartada: "No avanza",
} as const;
export type Estado = keyof typeof ESTADOS;

/** Por qué no avanzó: en Métricas se ve cuál pesa más. */
export const MOTIVOS = {
  precio: "No puede pagarlo ahora",
  momento: "No es su momento",
  "no-responde": "Dejó de responder",
  dudas: "No la convenció la propuesta",
  "no-es": "No es para esta persona",
} as const;
export type Motivo = keyof typeof MOTIVOS;

/** Lo que se vende, con el nombre que tiene en Whop. Los ids son los niveles de src/lib/whop.ts y quedan guardados en cada venta. */
export const TICKETS = {
  "247": { nombre: "Escuela MAG", detalle: "3 meses de acceso", precio: 247 },
  "777": { nombre: "Escuela MAG ANUAL", detalle: "12 meses de acceso", precio: 777 },
  "1997": { nombre: "Escuela MAG VIP", detalle: "La mentoría 1 a 1 con Paula", precio: 1997 },
} as const;
export type Ticket = keyof typeof TICKETS;

const es =
  <T extends object>(opciones: T) =>
  (valor: unknown): valor is keyof T =>
    typeof valor === "string" && Object.hasOwn(opciones, valor);

export const esCloser = es(CLOSERS);
export const esEstado = es(ESTADOS);
export const esMotivo = es(MOTIVOS);
export const esTicket = es(TICKETS);

/**
 * Una reserva se guarda en el «nivel» de su compra: lo que pagó en pesos y, cuando el closer lo define, para qué
 * ticket es. «reserva-100000» pasa a ser «reserva-100000-777».
 */
export const nivelDeReserva = (pesos: number, ticket: Ticket | null = null) => ["reserva", pesos, ticket].filter(Boolean).join("-");

/** Null si esa compra no es una reserva. */
export function leerReserva(nivel: string): { pesos: number; ticket: Ticket | null } | null {
  const [, pesos, ticket] = /^reserva-(\d+)(?:-(\d+))?$/.exec(nivel) ?? [];
  return pesos ? { pesos: Number(pesos), ticket: esTicket(ticket) ? ticket : null } : null;
}

const PESOS = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
export const enPesos = (monto: number) => `$${PESOS.format(monto)}`;

export const LARGO_NOTA_EQUIPO = 2000;

export const CAMINOS: Record<Camino, string> = {
  whatsapp: "WhatsApp",
  llamada: "Llamada",
  "alto-ticket": "Alto ticket",
};

export const TEMPERATURAS: Record<Temperatura, string> = { caliente: "Caliente", tibia: "Tibio", fria: "Frío" };

/** Lo que se vende, para el texto que el closer pega en su IA. Si cambia la oferta o un precio, cambiarlo acá. */
export const OFERTAS = [
  "Escuela de Magnetismo Avanzado (USD 247): 3 meses de acceso. Curso Magnética 1.0, la Escuela Magnética, Magnética 2.0 desde enero, llamadas en vivo con Paula todos los sábados y comunidad de WhatsApp.",
  "Escuela MAG ANUAL (USD 777): 12 meses de acceso. Todo lo anterior, más un grupo VIP donde responde Paula, una llamada extra por mes en grupo chico durante 3 meses, calendario lunar 2027, workbook, la IA de Paula y una hipnosis personalizada.",
  "Escuela MAG VIP (USD 1.997): todo lo del anual, más una llamada 1 a 1 por mes con Paula durante 3 meses.",
];

export const PERFIL = {
  titulo: "¿Quién sos?",
  texto: "Vas a ver primero tus leads. Cuando quieras, pasás a todo el equipo.",
  todo: "Superviso a todo el equipo",
};

export const ENTRADA = {
  titulo: "Panel del equipo",
  texto: "Los leads de Paula, con todo lo que contaron.",
  campo: "Clave del equipo",
  boton: "Entrar",
  entrando: "Entrando…",
  error: "La clave no es correcta.",
  sinConfigurar: "El panel todavía no está configurado: falta cargar la clave.",
};
