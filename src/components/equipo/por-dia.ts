// Roadmap requests over time. Days are «2026-12-19», already in Argentina time (lead.dia).

export type Tramo = { desde: string; hasta: string; pedidos: number };

const UN_DIA = 86_400_000;

/** One entry per day from the first request to today, the empty days too. */
export function porDia(dias: string[], hoy: string): Tramo[] {
  if (dias.length === 0) return [];
  const cuenta = new Map<string, number>();
  for (const dia of dias) cuenta.set(dia, (cuenta.get(dia) ?? 0) + 1);
  const primero = dias.reduce((a, b) => (b < a ? b : a));
  const tramos: Tramo[] = [];
  for (let t = Date.parse(primero); t <= Date.parse(hoy); t += UN_DIA) {
    const dia = new Date(t).toISOString().slice(0, 10);
    tramos.push({ desde: dia, hasta: dia, pedidos: cuenta.get(dia) ?? 0 });
  }
  return tramos;
}

/** The same days grouped by week, Monday to Sunday: for long periods. */
export function porSemana(dias: Tramo[]): Tramo[] {
  const semanas: Tramo[] = [];
  for (const dia of dias) {
    const ultima = semanas.at(-1);
    if (ultima && new Date(dia.desde).getUTCDay() !== 1) {
      ultima.hasta = dia.hasta;
      ultima.pedidos += dia.pedidos;
    } else semanas.push({ ...dia });
  }
  return semanas;
}
