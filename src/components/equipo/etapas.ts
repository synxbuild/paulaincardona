// What «agendó» and «compró» mean for a lead. One definition for the metrics tables and the Instagram report.

import type { Lead } from "./lead";

export const agendo = (l: Lead) => Boolean(l.pasos.agendo) || l.estado === "agendada" || l.estado === "ausente";
export const compro = (l: Lead) => l.estado === "compro";
/** USD sold: the sum of «venta» of the leads that bought. */
export const vendido = (leads: Lead[]) => leads.filter(compro).reduce((suma, l) => suma + (l.venta ?? 0), 0);
