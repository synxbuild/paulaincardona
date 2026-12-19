"use client";

import { useState, type CSSProperties } from "react";
import { Scissors } from "lucide-react";
import { Bajada } from "@/components/registro-webinar/ui";
import { PAGINA } from "./contenido";
import { Dibujo } from "./Dibujo";
import type { NivelId } from "./perfiles";

/** The step where the loop breaks for each level: there, she goes back to the start. */
const QUIEBRE: Record<NivelId, number> = { hacer: 3, sentir: 1, ser: 2 };

const C = 100;
const R = 66;
/** Four points on the circle: top, right, bottom, left (clockwise). */
const PUNTOS = [0, 1, 2, 3].map((i) => {
  const a = (i * Math.PI) / 2 - Math.PI / 2;
  return { x: C + R * Math.cos(a), y: C + R * Math.sin(a) };
});
/** An arc between two points, leaving room around each node. */
function arco(i: number) {
  const a0 = (i * Math.PI) / 2 - Math.PI / 2 + 0.3;
  const a1 = ((i + 1) * Math.PI) / 2 - Math.PI / 2 - 0.3;
  const p0 = { x: C + R * Math.cos(a0), y: C + R * Math.sin(a0) };
  const p1 = { x: C + R * Math.cos(a1), y: C + R * Math.sin(a1) };
  return `M${p0.x.toFixed(1)} ${p0.y.toFixed(1)} A${R} ${R} 0 0 1 ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
}

/** Each arc is uncovered the way it turns: rightwards, down, leftwards, up. */
const SENTIDO = ["-20% 100% -20% -20%", "-20% -20% 100% -20%", "-20% -20% -20% 100%", "100% -20% -20% -20%"];
/** One step after the other, in seconds. */
const PASO = 0.4;
const ritmo = (r: number, t: number, mas = {}) => ({ "--r": `${r}s`, "--t": `${t}s`, ...mas }) as CSSProperties;

/** The loop that always brings her back to the same place: a circle she can see, and cut. */
export function Bucle({ pasos, nivel }: { pasos: readonly string[]; nivel: NivelId }) {
  const [cortado, setCortado] = useState(false);
  const quiebre = QUIEBRE[nivel];

  return (
    <>
      <div className="mt-8 grid items-center gap-6 sm:grid-cols-[15rem_minmax(0,1fr)] sm:gap-10">
        <Dibujo className="mx-auto w-56 sm:w-full">
          <svg viewBox="0 0 200 200" className="block w-full" role="img" aria-label="Tu bucle: cuatro pasos que se repiten">
            <defs>
              <marker id="bucle-punta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M1 1 L9 5 L1 9" fill="none" stroke="var(--color-tinta)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </marker>
            </defs>
            <circle cx={C} cy={C} r={R + 18} fill="none" stroke="var(--color-tinta)" strokeOpacity="0.12" />
            {[0, 1, 2, 3].map((i) => {
              const corte = cortado && i === quiebre;
              return (
                <path
                  key={i}
                  d={arco(i)}
                  className="dib-corre"
                  style={ritmo(i * PASO + 0.2, PASO, { "--desde": SENTIDO[i] })}
                  fill="none"
                  stroke={corte ? "var(--color-acento)" : "var(--color-tinta)"}
                  strokeWidth="1.4"
                  strokeDasharray={corte ? "2 4" : "3 3"}
                  markerEnd={corte ? undefined : "url(#bucle-punta)"}
                />
              );
            })}
            {/* It goes round and round, until she cuts it. */}
            {!cortado && (
              <g className="dib-vuelta" style={ritmo(4 * PASO + 0.4, 0, { transformOrigin: `${C}px ${C}px` })}>
                <circle cx={C} cy={C - R} r="4.5" fill="var(--color-acento)" />
              </g>
            )}
            {cortado && (() => {
              const a = (quiebre * Math.PI) / 2 - Math.PI / 2 + Math.PI / 4;
              const x = C + R * Math.cos(a);
              const y = C + R * Math.sin(a);
              return (
                <g transform={`translate(${x} ${y})`}>
                  <g className="marca-hecha" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
                    <circle r="9" fill="var(--color-acento)" />
                    <path d="M-3.5 -3.5 L3.5 3.5 M3.5 -3.5 L-3.5 3.5" stroke="var(--color-crema)" strokeWidth="1.8" strokeLinecap="round" />
                  </g>
                </g>
              );
            })()}
            {PUNTOS.map((p, i) => {
              const es = i === quiebre;
              return (
                <g key={i} className="dib-llega" style={ritmo(i * PASO, 0.35)}>
                  <circle cx={p.x} cy={p.y} r="12" fill={es ? "var(--color-acento)" : "var(--color-papel)"} stroke={es ? "var(--color-acento)" : "var(--color-tinta)"} strokeWidth="1.4" />
                  <text x={p.x} y={p.y + 5} textAnchor="middle" className="font-bajada text-[15px] font-semibold italic" fill={es ? "var(--color-crema)" : "var(--color-tinta)"}>
                    {i + 1}
                  </text>
                </g>
              );
            })}
            <text x={C} y={C - 2} textAnchor="middle" className="text-[9.5px] font-semibold uppercase tracking-[0.2em]" fill="var(--color-tinta)">
              Tu bucle
            </text>
            <text x={C} y={C + 14} textAnchor="middle" className="font-bajada text-[13px] italic" fill="var(--color-gris)">
              lo de siempre
            </text>
          </svg>
        </Dibujo>

        <ol className="border-t border-tinta/20">
          {pasos.map((texto, i) => {
            const es = i === quiebre;
            return (
              <li key={texto} className={`flex items-baseline gap-4 border-b border-tinta/20 py-3.5 ${es ? "relative" : ""}`}>
                <span
                  aria-hidden
                  className={`flex h-7 w-7 shrink-0 translate-y-[5px] items-center justify-center rounded-full border font-bajada text-[15px] font-semibold italic ${es ? "border-acento bg-acento text-crema" : "border-tinta text-tinta"}`}
                >
                  {i + 1}
                </span>
                <span className={`text-[16px] leading-snug ${es ? "font-semibold text-acento" : "text-texto"}`}>
                  {texto}
                  {es && <span className="ml-2 whitespace-nowrap font-bajada text-[1.05rem] font-semibold italic text-acento">← así te pasa a vos</span>}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div aria-live="polite" className="mt-8 flex min-h-[3.5rem] items-center justify-center">
        {!cortado && (
          <button
            type="button"
            onClick={() => setCortado(true)}
            className="inline-flex min-h-11 items-center gap-2.5 rounded-[8px] border border-tinta px-5 text-[13px] font-semibold uppercase tracking-[0.14em] text-tinta transition hover:bg-tinta hover:text-crema print:hidden"
          >
            <Scissors aria-hidden className="h-4 w-4" strokeWidth={2} />
            {PAGINA.bucle.boton}
          </button>
        )}
        <Bajada className={`text-balance text-center !text-[1.4rem] text-acento ${cortado ? "entra" : "hidden print:block"}`}>{PAGINA.bucle.remate}</Bajada>
      </div>
    </>
  );
}
