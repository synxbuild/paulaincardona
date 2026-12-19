"use client";

import { useState, type CSSProperties } from "react";
import { Dibujo } from "./Dibujo";
import type { NivelId } from "./perfiles";

// No numbers on screen: the drawing shows where she is, never a score. BORRADOR until Paula's narrative.

/** The five dimensions of the energetic state, from the masterclass. */
const EJES = ["Pensamientos", "Emociones", "Cuerpo", "Intenciones", "Espiritualidad"];
const HOY: Record<NivelId, number[]> = { hacer: [0.45, 0.4, 0.3, 0.45, 0.35], sentir: [0.55, 0.5, 0.35, 0.5, 0.55], ser: [0.7, 0.65, 0.55, 0.65, 0.7] };
const SIGUIENTE = [0.92, 0.9, 0.88, 0.92, 0.9];

const CX = 170;
const CY = 118;
const R = 84;
/** «i» can fall between two axes: that is where the touch area of each one ends. */
const punto = (i: number, k: number) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
  return [CX + R * k * Math.cos(a), CY + R * k * Math.sin(a)];
};
const unir = (puntos: number[][]) => puntos.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ");
const forma = (ks: number[]) => unir(ks.map((k, i) => punto(i, k)));

/** Where that dimension stands today, next to her other four. */
function lectura(hoy: number[], i: number) {
  if (hoy[i] === Math.min(...hoy)) return "Lo que más te queda por entrenar.";
  if (hoy[i] === Math.max(...hoy)) return "Lo más avanzado que tenés hoy.";
  return "En camino: todavía queda un tramo.";
}

/** Today and her next level on the same star. Touching a dimension says how it stands. */
export function Estrella5({ nivel }: { nivel: NivelId }) {
  const [elegido, setElegido] = useState<number | null>(null);
  const hoy = HOY[nivel];
  const crece = (r: string) => ({ transformOrigin: `${CX}px ${CY}px`, "--t": "0.9s", "--r": r }) as CSSProperties;

  return (
    <figure className="mt-6">
      <p className="mx-auto max-w-[32rem] text-center leading-relaxed text-texto">Tu estado energético en sus cinco dimensiones, hoy y en tu siguiente nivel. El cambio es integral: no podés pensar una cosa y sentir otra.</p>
      <Dibujo className="mx-auto mt-2 w-full max-w-sm">
        <svg viewBox="-30 0 400 236" className="block w-full" role="group" aria-label="Tu siguiente nivel, comparado con hoy">
          {[0.25, 0.5, 0.75, 1].map((k) => (
            <polygon key={k} points={forma([k, k, k, k, k])} fill="none" stroke="var(--color-gris)" strokeOpacity="0.4" />
          ))}
          {EJES.map((_, i) => {
            const [x, y] = punto(i, 1);
            const es = elegido === i;
            return <line key={i} x1={CX} y1={CY} x2={x} y2={y} stroke={es ? "var(--color-acento)" : "var(--color-gris)"} strokeWidth={es ? 2 : 1} strokeOpacity={es ? 1 : 0.3} />;
          })}
          <g className="dib-crece" style={crece("0s")}>
            <polygon points={forma(hoy)} fill="var(--color-acero)" fillOpacity="0.35" stroke="var(--color-tinta)" strokeWidth="1.5" strokeDasharray="4 3" />
          </g>
          <g className="dib-crece" style={crece("0.7s")}>
            <polygon points={forma(SIGUIENTE)} fill="var(--color-acento)" fillOpacity="0.15" stroke="var(--color-acento)" strokeWidth="2" />
          </g>
          {EJES.map((e, i) => {
            const [x, y] = punto(i, 1.14);
            const [hx, hy] = punto(i, hoy[i]);
            const [sx, sy] = punto(i, SIGUIENTE[i]);
            const es = elegido === i;
            const elegir = () => setElegido(es ? null : i);
            return (
              <g
                key={e}
                role="button"
                tabIndex={0}
                aria-pressed={es}
                aria-label={`${e}: ${lectura(hoy, i)}`}
                onClick={elegir}
                onKeyDown={(tecla) => {
                  if (tecla.key !== "Enter" && tecla.key !== " ") return;
                  tecla.preventDefault();
                  elegir();
                }}
                className="cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-acento"
              >
                {/* The whole slice answers, not only the letters. */}
                <polygon points={unir([[CX, CY], punto(i - 0.5, 1.5), punto(i, 1.5), punto(i + 0.5, 1.5)])} fill="transparent" />
                <circle cx={hx} cy={hy} r={es ? 5 : 3} fill="var(--color-tinta)" className="dib-llega" style={{ "--r": "0.6s" } as CSSProperties} />
                {es && <circle cx={sx} cy={sy} r="5" fill="var(--color-acento)" />}
                <text
                  x={x}
                  y={y + 4}
                  textAnchor={Math.abs(x - CX) < 8 ? "middle" : x > CX ? "start" : "end"}
                  className="select-none text-[10px] font-semibold uppercase tracking-[0.05em]"
                  fill={es ? "var(--color-acento)" : "var(--color-tinta)"}
                >
                  {e}
                </text>
              </g>
            );
          })}
        </svg>
      </Dibujo>
      <figcaption>
        <span className="mt-1 flex justify-center gap-5 text-[13px] text-texto">
          <span className="flex items-center gap-2"><span className="h-0 w-5 border-t-2 border-dashed border-tinta" />hoy</span>
          <span className="flex items-center gap-2"><span className="h-0.5 w-5 bg-acento" />tu siguiente nivel</span>
        </span>
        <span aria-live="polite" className="mt-3 block min-h-11 text-center leading-snug print:hidden">
          {elegido === null ? (
            <span className="text-[13px] text-gris">Tocá una dimensión para ver cómo está hoy</span>
          ) : (
            <>
              <strong className="font-semibold text-acento">{EJES[elegido]}.</strong> {lectura(hoy, elegido)}
            </>
          )}
        </span>
      </figcaption>
    </figure>
  );
}
