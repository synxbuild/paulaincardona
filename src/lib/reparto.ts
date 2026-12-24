import { WHATSAPP_EQUIPO, repartir } from "@/components/aplicar/contenido";
import type { Closer } from "@/components/equipo/contenido";

/**
 * The closer whose WhatsApp the web shows this person. Calendars are not split here: the USD 500+ one follows the queue
 * (lib/calendly.ts) and the one for less than USD 500 is fixed (CALENDLY_MENOS_500). Both are decided when the form is
 * sent, and what she sees on /agenda comes from the same decision (the «calendario» of her cookie).
 */
export function closerDelWhatsapp(codigo: string): Closer | null {
  const numero = repartir(WHATSAPP_EQUIPO.map((c) => c.numero), codigo);
  return WHATSAPP_EQUIPO.find((c) => c.numero === numero)?.closer ?? null;
}
