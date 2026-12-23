// Lo que el panel sabe de cada pedido de roadmap: en qué punto de la entrega está. Sale de lo anotado en «movimientos».

import type { Lead } from "./lead";

/** De peor a mejor. Cada pedido tiene uno solo: el más avanzado que se pueda probar. */
export type EstadoRoadmap = "fallo" | "sin-registro" | "enviado" | "abrio" | "termino" | "practica";

export const ESTADOS_ROADMAP: Record<EstadoRoadmap, { nombre: string; color: string }> = {
  fallo: { nombre: "Falló el envío", color: "bg-red-50 text-red-800" },
  "sin-registro": { nombre: "Sin registro del envío", color: "bg-slate-100 text-slate-600" },
  enviado: { nombre: "Enviado, sin abrir", color: "bg-blue-50 text-blue-800" },
  abrio: { nombre: "Lo abrió", color: "bg-cyan-50 text-cyan-900" },
  termino: { nombre: "Lo terminó", color: "bg-emerald-50 text-emerald-900" },
  practica: { nombre: "Practica", color: "bg-violet-50 text-violet-800" },
};

/** Abrirlo prueba que el mail llegó, aunque no haya registro del envío o haya figurado como fallido. */
export const abrio = (lead: Lead) => Boolean(lead.pasos.roadmap) || lead.pasos.leido > 0 || Boolean(lead.pasos.termino) || lead.pasos.practica > 0;

/** No se pudo armar el link, o el último intento de mandarlo falló (un reenvío que salió bien lo arregla). */
export function fallo(lead: Lead): boolean {
  if (!lead.roadmap) return true;
  const ultimo = lead.envios.at(-1);
  return ultimo !== undefined && !ultimo.ok;
}

/** El mail salió: el primero o un reenvío, y MailerLite lo recibió. */
export const salio = (lead: Lead) => lead.envios.some((e) => e.ok);

/** Por qué falló, para mostrarlo al lado del estado: el último intento anotado, o que no hay link. */
export function motivoDelFallo(lead: Lead): string {
  const ultimo = lead.envios.at(-1);
  if (ultimo && !ultimo.ok) return ultimo.motivo;
  return lead.roadmap ? "" : "no se pudo armar su link";
}

export function estadoDe(lead: Lead): EstadoRoadmap {
  if (lead.pasos.practica > 0) return "practica";
  if (lead.pasos.termino) return "termino";
  if (abrio(lead)) return "abrio";
  if (fallo(lead)) return "fallo";
  return salio(lead) ? "enviado" : "sin-registro";
}

/** Las opciones del filtro. «Lo abrió» incluye a quien ya lo terminó o practica: son quienes lo abrieron. */
export const FILTROS_ROADMAP = [
  ["todos", "Todos"],
  ["fallo", "Falló el envío / sin link"],
  ["sin-registro", "Sin registro del envío"],
  ["enviado", "Enviado, sin abrir"],
  ["abrio", "Lo abrió"],
  ["termino", "Lo terminó"],
  ["practica", "Practica"],
  // Conversion: what she did after the roadmap. Independent of the delivery state above.
  ["toco", "Tocó «Quiero aplicar»"],
  ["whatsapp", "WhatsApp desde el roadmap"],
  ["aplico", "Aplicó al programa"],
  ["compro", "Compró"],
] as const;

export type FiltroRoadmap = (typeof FILTROS_ROADMAP)[number][0];

export function enFiltro(lead: Lead, filtro: FiltroRoadmap, conversion?: Conversion): boolean {
  switch (filtro) {
    case "todos":
      return true;
    case "toco":
      return tocoAplicar(lead, conversion);
    case "whatsapp":
      return Boolean(lead.pasos.whatsappRoadmap);
    case "aplico":
      return Boolean(conversion?.aplico);
    case "compro":
      return Boolean(conversion?.compro);
    case "abrio":
      return abrio(lead);
    case "termino":
      return Boolean(lead.pasos.termino);
    case "practica":
      return lead.pasos.practica > 0;
    default:
      return estadoDe(lead) === filtro;
  }
}

/** «HACER» → «Hacer»: el formulario guarda el nivel en mayúsculas. */
export const nivelLindo = (nivel: string | undefined) => (nivel ? nivel[0] + nivel.slice(1).toLowerCase() : "");

/** «Dinero y vocación · Hacer», con lo que haya. */
export const perfilDe = (lead: Lead) => [lead.r.area, nivelLindo(lead.r.nivel)].filter(Boolean).join(" · ");

/**
 * What she did after the roadmap, besides what the request itself records (see lead.pasos). Built on the server,
 * where every lead is at hand: «programa» is the id of her program lead, «aplico» and «compro» are the dates (empty:
 * not yet; «compro» is «Sí» when there is no date to show).
 */
export type Conversion = { programa: string | null; aplico: string; compro: string; /** She had applied to the program before asking for the roadmap: shown, not counted. */ antes: boolean; /** Her application carries utm_source=roadmap. */ viaLink: boolean };

/** Tapped «Quiero aplicar»; applying through that link (utm_source=roadmap) proves the tap even if the beacon was lost. */
export const tocoAplicar = (lead: Lead, conversion?: Conversion) => Boolean(lead.pasos.tocoAplicar) || Boolean(conversion?.viaLink);

const compro = (lead: Lead) => lead.estado === "compro" || Boolean(lead.pasos.compro) || lead.manuales.some((p) => !p.reserva);
const cuandoCompro = (lead: Lead) => lead.pasos.compro || lead.manuales.find((p) => !p.reserva)?.cuando || "Sí";

/**
 * Program leads of the same email: the earliest one dated after the request counts as hers. If none is later, one that came
 * through the roadmap link counts; one from before the request is only shown. She bought if that lead did, or if the request
 * itself became a sale (the team can close it from here).
 */
export function conversionDe(pedido: Lead, leads: Lead[]): Conversion {
  const email = pedido.email.trim().toLowerCase();
  const suyos = email
    ? leads.filter((l) => !l.delRoadmap && l.email.trim().toLowerCase() === email).sort((a, b) => a.fecha.localeCompare(b.fecha))
    : [];
  const programa = suyos.find((l) => l.fecha > pedido.fecha) ?? suyos.find((l) => l.desdeRoadmap) ?? null;
  // A sale goes to her newest application (leadDe in lib/panel.ts), which may not be the first one after the request.
  const otraVendida = programa ? suyos.find((l) => (l.fecha > pedido.fecha || l === programa) && compro(l)) : undefined;
  const vendida = pedido.estado === "compro" ? pedido : (otraVendida ?? null);
  return {
    programa: (programa ?? suyos[0])?.id ?? null,
    aplico: programa ? programa.cuando : "",
    compro: vendida ? cuandoCompro(vendida) : "",
    antes: !programa && suyos.length > 0,
    viaLink: Boolean(programa?.desdeRoadmap),
  };
}

export type Cuentas = {
  pedidos: number;
  abrieron: number;
  enviados: number;
  sinRegistro: number;
  fallaron: number;
  leyeron: number;
  terminaron: number;
  practican: number;
  tocaron: number;
  whatsapp: number;
  aplicaron: number;
  compraron: number;
};

/** abrieron + enviados + sinRegistro + fallaron = pedidos: each request has exactly one estadoDe. */
export const contar = (leads: Lead[], conversiones: Record<string, Conversion> = {}): Cuentas => ({
  pedidos: leads.length,
  abrieron: leads.filter(abrio).length,
  enviados: leads.filter((l) => estadoDe(l) === "enviado").length,
  sinRegistro: leads.filter((l) => estadoDe(l) === "sin-registro").length,
  fallaron: leads.filter((l) => estadoDe(l) === "fallo").length,
  leyeron: leads.filter((l) => l.pasos.leido >= 50).length,
  terminaron: leads.filter((l) => l.pasos.termino).length,
  practican: leads.filter((l) => l.pasos.practica > 0).length,
  tocaron: leads.filter((l) => tocoAplicar(l, conversiones[l.id])).length,
  whatsapp: leads.filter((l) => l.pasos.whatsappRoadmap).length,
  aplicaron: leads.filter((l) => conversiones[l.id]?.aplico).length,
  compraron: leads.filter((l) => conversiones[l.id]?.compro).length,
});
