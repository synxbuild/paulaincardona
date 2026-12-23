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
] as const;

export type FiltroRoadmap = (typeof FILTROS_ROADMAP)[number][0];

export function enFiltro(lead: Lead, filtro: FiltroRoadmap): boolean {
  switch (filtro) {
    case "todos":
      return true;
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

export type Cuentas = {
  pedidos: number;
  abrieron: number;
  enviados: number;
  sinRegistro: number;
  fallaron: number;
  leyeron: number;
  terminaron: number;
  practican: number;
};

/** abrieron + enviados + sinRegistro + fallaron = pedidos: each request has exactly one estadoDe. */
export const contar = (leads: Lead[]): Cuentas => ({
  pedidos: leads.length,
  abrieron: leads.filter(abrio).length,
  enviados: leads.filter((l) => estadoDe(l) === "enviado").length,
  sinRegistro: leads.filter((l) => estadoDe(l) === "sin-registro").length,
  fallaron: leads.filter((l) => estadoDe(l) === "fallo").length,
  leyeron: leads.filter((l) => l.pasos.leido >= 50).length,
  terminaron: leads.filter((l) => l.pasos.termino).length,
  practican: leads.filter((l) => l.pasos.practica > 0).length,
});
