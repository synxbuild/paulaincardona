// The Instagram report that gets copied to WhatsApp. A pure function: leads and a range of days in, text out.

import { agendo, compro, vendido } from "./etapas";
import type { Lead } from "./lead";

const NUMERO = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });

/** «2026-12-24» → «24/12». */
const corto = (dia: string) => `${dia.slice(8, 10)}/${dia.slice(5, 7)}`;

/** Aplicaron, agendaron y compraron: the same three numbers for a group of leads. */
function resumen(suyos: Lead[]) {
  const compraron = suyos.filter(compro);
  return { aplicaron: suyos.length, agendaron: suyos.filter(agendo).length, compraron: compraron.length, dolares: vendido(suyos) };
}

/**
 * Instagram leads that applied from «desde» to «hasta» (days in Argentina, «2026-12-24», both included).
 * Visits per link are not counted by day, so «entraron por el link» is not part of it.
 */
export function reporteInstagram(leads: Lead[], desde: string, hasta: string): string {
  const suyos = leads.filter((l) => l.canal === "instagram" && l.dia >= desde && l.dia <= hasta);
  const todo = resumen(suyos);
  const menos = suyos.filter((l) => !l.desde500).length;
  const titulo = desde === hasta ? `hoy (${corto(hasta)})` : `desde ${corto(desde)} hasta ${corto(hasta)}`;
  const piezas = [...new Set(suyos.map((l) => l.pieza))]
    .map((pieza) => ({ pieza, ...resumen(suyos.filter((l) => l.pieza === pieza)) }))
    .sort((a, b) => b.aplicaron - a.aplicaron || a.pieza.localeCompare(b.pieza));
  return [
    `📊 *Instagram – ${titulo}*`,
    `• Aplicaron: ${todo.aplicaron} (${menos} de menos de USD 500 · ${todo.aplicaron - menos} de 500 o más)`,
    `• Agendaron llamada: ${todo.agendaron}`,
    `• Compraron: ${todo.compraron} · USD ${NUMERO.format(todo.dolares)}`,
    ...(piezas.length > 0
      ? ["Por pieza:", ...piezas.map((p) => `• ${p.pieza}: ${p.aplicaron} aplicaron · ${p.agendaron} agendaron · ${p.compraron} compraron`)]
      : []),
  ].join("\n");
}
