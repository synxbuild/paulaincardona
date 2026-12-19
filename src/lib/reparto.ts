import { CALENDLY } from "@/components/agenda/contenido";
import { WHATSAPP_EQUIPO, repartir } from "@/components/aplicar/contenido";
import type { Destino } from "@/components/aplicar/cookie";
import type { Closer } from "@/components/equipo/contenido";

/** The closer who gets this application: the one whose WhatsApp or calendar the web shows her. */
export function closerDe(destino: Destino, codigo: string): Closer | null {
  if (destino === "agenda") {
    const link = repartir(CALENDLY.map((c) => c.link), codigo);
    return CALENDLY.find((c) => c.link === link)?.closer ?? null;
  }
  const numero = repartir(WHATSAPP_EQUIPO.map((c) => c.numero), codigo);
  return WHATSAPP_EQUIPO.find((c) => c.numero === numero)?.closer ?? null;
}
