import { conversionDe } from "@/components/equipo/entrega-roadmap";
import { armarLead } from "@/components/equipo/lead";
import { TOPE, hoy, leerCompras, leerFichas } from "@/lib/panel";

/** What both tabs of Roadmaps read: the requests and what each one did after the roadmap. Check the session first. */
export async function leerPedidos() {
  const [fichas, compras] = await Promise.all([leerFichas(), leerCompras()]);
  const dia = hoy();
  const leads = fichas?.map((f) => armarLead(f, dia, compras));
  const pedidos = leads?.filter((l) => l.delRoadmap) ?? [];
  // The same person may also have applied to the program (and bought) with that email: see conversionDe.
  const conversiones = Object.fromEntries(pedidos.map((l) => [l.id, conversionDe(l, leads ?? [])]));
  return {
    leads,
    pedidos,
    conversiones,
    dia,
    completo: (leads?.length ?? 0) < TOPE,
    sinAtender: leads?.filter((l) => l.programa && l.estado === "nueva").map(({ id, nombre, inversion, asignada }) => ({ id, nombre, inversion, asignada })) ?? null,
  };
}
