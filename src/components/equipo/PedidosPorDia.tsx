"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { porSemana, type Tramo } from "./por-dia";

/** Days shown until «Todo» is chosen. */
const RECIENTES = 30;

const FECHA = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", timeZone: "UTC" });
const fecha = (dia: string) => FECHA.format(new Date(dia));
const nombreDe = ({ desde, hasta }: Tramo) => (desde === hasta ? fecha(desde) : `${fecha(desde)} al ${fecha(hasta)}`);
const cuantos = (n: number) => `${n} ${n === 1 ? "pedido" : "pedidos"}`;

/** Top of the axis: a round number with a round half. */
function tope(maximo: number) {
  for (let escala = 1; ; escala *= 10) {
    const elegido = [4, 6, 8, 10, 20].find((n) => n * escala >= maximo);
    if (elegido) return elegido * escala;
  }
}

/** Columns of requests per day; past RECIENTES days, «Todo» groups them by week. */
export function PedidosPorDia({ dias }: { dias: Tramo[] }) {
  const [todo, setTodo] = useState(false);
  const [elegido, setElegido] = useState<number | null>(null);
  const largo = dias.length > RECIENTES;
  const tramos = !largo ? dias : todo ? porSemana(dias) : dias.slice(-RECIENTES);
  const maximo = Math.max(...tramos.map((t) => t.pedidos));
  const arriba = tope(maximo);
  const delMaximo = maximo > 0 ? tramos.findLastIndex((t) => t.pedidos === maximo) : -1;
  const ultimo = tramos.length - 1;
  const actual = elegido === null ? null : tramos[elegido];
  const total = tramos.reduce((suma, t) => suma + t.pedidos, 0);

  // The whole plot is the target and x picks the column: on a phone one column is only a few pixels wide.
  const senalar = (e: PointerEvent<HTMLDivElement>) => {
    const { left, width } = e.currentTarget.getBoundingClientRect();
    setElegido(Math.min(ultimo, Math.max(0, Math.floor(((e.clientX - left) / width) * tramos.length))));
  };
  const teclear = (e: KeyboardEvent) => {
    const desde = elegido ?? ultimo;
    const hasta = { ArrowLeft: desde - 1, ArrowRight: desde + 1, Home: 0, End: ultimo }[e.key];
    if (hasta === undefined) return;
    e.preventDefault();
    setElegido(Math.min(ultimo, Math.max(0, hasta)));
  };

  return (
    <>
      {largo && (
        <div role="group" aria-label="Período" className="mb-4 grid grid-cols-2 gap-1 rounded-lg bg-slate-200/70 p-1 sm:w-72">
          {(
            [
              [false, `Últimos ${RECIENTES} días`],
              [true, "Todo, por semana"],
            ] as const
          ).map(([valor, nombre]) => (
            <button
              key={nombre}
              type="button"
              aria-pressed={todo === valor}
              onClick={() => {
                setTodo(valor);
                setElegido(null);
              }}
              className="min-h-11 rounded-md px-2 text-sm font-medium text-slate-600 aria-pressed:bg-white aria-pressed:text-slate-900 aria-pressed:shadow-sm sm:min-h-9"
            >
              {nombre}
            </button>
          ))}
        </div>
      )}

      <p aria-hidden className="text-sm text-slate-600">
        <b className="font-semibold text-slate-900">{cuantos(actual ? actual.pedidos : total)}</b> · {actual ? nombreDe(actual) : "en todo el período"}
      </p>

      <div className="flex gap-2 pt-5">
        <div aria-hidden className="relative h-40 w-7 shrink-0 text-right text-[11px] tabular-nums text-slate-500">
          {[arriba, arriba / 2, 0].map((n) => (
            <span key={n} className="absolute right-0 translate-y-1/2" style={{ bottom: `${(n / arriba) * 100}%` }}>
              {n}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div className="relative h-40">
            {[1, 0.5, 0].map((n) => (
              <span key={n} aria-hidden className={`absolute inset-x-0 border-t ${n === 0 ? "border-slate-300" : "border-slate-100"}`} style={{ bottom: `${n * 100}%` }} />
            ))}
            <div
              role="slider"
              tabIndex={0}
              aria-label="Pedidos por fecha. Se recorre con las flechas."
              aria-valuemin={0}
              aria-valuemax={ultimo}
              aria-valuenow={elegido ?? ultimo}
              aria-valuetext={`${nombreDe(tramos[elegido ?? ultimo])}: ${cuantos(tramos[elegido ?? ultimo].pedidos)}`}
              onPointerDown={senalar}
              onPointerMove={senalar}
              // A finger leaves the plot as soon as it lifts: what it chose stays.
              onPointerLeave={(e) => e.pointerType === "mouse" && setElegido(null)}
              onKeyDown={teclear}
              onFocus={(e) => e.currentTarget.matches(":focus-visible") && setElegido((i) => i ?? ultimo)}
              className="absolute inset-0 flex touch-pan-y select-none gap-0.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              {tramos.map((t, i) => (
                <span key={t.desde} aria-hidden className={`flex min-w-0 flex-1 items-end justify-center ${i === elegido ? "bg-slate-100" : ""}`}>
                  <span className={`relative w-full max-w-6 rounded-t ${i === elegido ? "bg-[#0f4a96]" : "bg-[#257de0]"}`} style={{ height: `${(t.pedidos / arriba) * 100}%` }}>
                    {i === delMaximo && <span className="absolute bottom-full left-1/2 -translate-x-1/2 text-xs font-medium tabular-nums text-slate-900">{t.pedidos}</span>}
                  </span>
                </span>
              ))}
            </div>
          </div>
          <div aria-hidden className="mt-1.5 flex justify-between gap-2 text-[11px] tabular-nums text-slate-500">
            <span>{fecha(tramos[0].desde)}</span>
            {tramos.length > 1 && <span>{fecha(tramos[tramos.length - 1].hasta)}</span>}
          </div>
        </div>
      </div>

      <details className="mt-3 text-sm">
        <summary className="flex min-h-11 cursor-pointer items-center font-medium text-blue-700 sm:min-h-9">Ver como tabla</summary>
        <div className="max-h-64 overflow-y-auto">
          <table className="w-full max-w-xs">
            <thead className="sticky top-0 bg-white text-left text-xs text-slate-600">
              <tr>
                <th scope="col" className="py-1 font-medium">
                  Fecha
                </th>
                <th scope="col" className="py-1 text-right font-medium">
                  Pedidos
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {tramos.toReversed().map((t) => (
                <tr key={t.desde}>
                  <td className="py-1.5">{nombreDe(t)}</td>
                  <td className="py-1.5 text-right">{t.pedidos}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
