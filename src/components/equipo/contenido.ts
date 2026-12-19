// Textos y opciones del panel interno del equipo (/equipo).

import type { Camino, Temperatura } from "@/components/aplicar/preguntas";

/**
 * Quienes atienden. A quién le toca cada lead sale de los números de WhatsApp (aplicar/contenido.ts) y de los
 * calendarios (agenda/contenido.ts). Los ids quedan guardados en cada lead: no cambiarlos.
 */
export const CLOSERS = { fran: "Fran", ismael: "Ismael", dani: "Dani", aldana: "Aldana" } as const;
export type Closer = keyof typeof CLOSERS;

/** Quienes pueden entrar al panel: los closers y quienes solo miran. */
export const MIEMBROS = { ...CLOSERS, paula: "Paula", laureano: "Laureano" } as const;
export type Miembro = keyof typeof MIEMBROS;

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

const es =
  <T extends object>(opciones: T) =>
  (valor: unknown): valor is keyof T =>
    typeof valor === "string" && Object.hasOwn(opciones, valor);

export const esCloser = es(CLOSERS);
export const esMiembro = es(MIEMBROS);
export const esEstado = es(ESTADOS);
export const esMotivo = es(MOTIVOS);

export const LARGO_NOTA_EQUIPO = 2000;

export const CAMINOS: Record<Camino, string> = {
  whatsapp: "WhatsApp",
  llamada: "Llamada",
  "alto-ticket": "Alto ticket",
};

export const TEMPERATURAS: Record<Temperatura, string> = { caliente: "Caliente", tibia: "Tibio", fria: "Frío" };

export const ENTRADA = {
  titulo: "Panel del equipo",
  texto: "Los leads de Paula, con todo lo que contaron.",
  quien: "¿Quién sos?",
  campo: "Clave del equipo",
  boton: "Entrar",
  entrando: "Entrando…",
  error: "La clave no es correcta.",
  sinNombre: "Elegí quién sos.",
  sinConfigurar: "El panel todavía no está configurado: falta cargar la clave.",
};
