"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { Dibujo } from "./Dibujo";

export type PuntoEstado = { nombre: string; nota: string; /** Place on the line, from 0 to 100. */ x: number };

/**
 * The line from survival to creation, with her place on it, and the list of what each point is.
 * Touching a point finds it in the list. «children» goes next to the list.
 */
export function EscalaEstado({ puntos, suyo, children }: { puntos: PuntoEstado[]; suyo: number; children: ReactNode }) {
  const [elegido, setElegido] = useState<number | null>(null);

  return (
    <>
      <Dibujo className="relative mt-8 px-1">
        <div
          className="h-3 rounded-full"
          style={{
            background: "linear-gradient(90deg, var(--color-vino), #c98a4b 45%, var(--color-cielo) 75%, var(--color-acero))",
          }}
        />
        {puntos.map((p, i) => (
          <button
            key={p.nombre}
            type="button"
            aria-pressed={i === elegido}
            aria-label={`${i + 1}. ${p.nombre}: ${p.nota}`}
            onClick={() => setElegido(i === elegido ? null : i)}
            className={`absolute top-1.5 grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] border-[#fbfcfa] font-bajada text-[12px] italic leading-none text-crema shadow before:absolute before:left-1/2 before:top-1/2 before:h-11 before:w-11 before:-translate-x-1/2 before:-translate-y-1/2 ${
              i === elegido ? "bg-tinta outline-2 outline-tinta" : "bg-[#7a7f85]"
            }`}
            style={{ left: `${p.x}%` }}
          >
            {i + 1}
          </button>
        ))}
        {/* Her place: it travels along the line from the first point. */}
        <span
          aria-hidden
          className="dib-viaja pointer-events-none absolute inset-x-0 top-1.5 block"
          style={{ "--desde": `${puntos[0].x - puntos[suyo].x}%`, "--t": "1.3s", "--r": "0.2s" } as CSSProperties}
        >
          <span className="absolute flex -translate-x-1/2 -translate-y-4 flex-col items-center" style={{ left: `${puntos[suyo].x}%` }}>
            <span className="grid h-8 w-8 place-items-center rounded-full border-[3px] border-[#fbfcfa] bg-acento font-bajada text-base italic leading-none text-crema shadow">{suyo + 1}</span>
            <span className="mt-1 whitespace-nowrap font-bajada text-[14px] italic text-acento">estás acá</span>
          </span>
        </span>
      </Dibujo>
      <div className="md:grid md:grid-cols-2 md:items-start md:gap-4">
        <div className="mt-12">
          <ol className="tarjeta overflow-hidden">
            {puntos.map((p, i) => {
              const es = i === suyo;
              const tono = es ? "text-acento" : i === elegido ? "text-tinta" : "text-gris";
              return (
                <li
                  key={p.nombre}
                  className={`flex items-baseline gap-3 border-b border-tinta/10 px-4 py-2 transition-colors last:border-b-0 ${i === elegido ? "bg-cielo/60 print:bg-transparent" : es ? "bg-acento/[0.09]" : ""}`}
                >
                  <span className={`font-bajada text-lg italic ${tono}`}>{i + 1}</span>
                  <span className={`font-display text-[15px] font-black ${es ? "text-acento" : "text-tinta"}`}>{p.nombre}{es && <span className="sr-only"> (estás acá)</span>}</span>
                  <span className={`ml-auto text-right text-[13px] leading-snug ${tono} ${es || i === elegido ? "font-medium" : ""}`}>{p.nota}</span>
                </li>
              );
            })}
          </ol>
          <p className="mt-2 text-center text-[13px] text-gris print:hidden">Tocá un punto de la línea para ver cuál es</p>
        </div>
        {children}
      </div>
    </>
  );
}
