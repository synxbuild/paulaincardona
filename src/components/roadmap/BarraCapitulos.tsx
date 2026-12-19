"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, Check, List, PenLine, X } from "lucide-react";
import { medir } from "@/lib/medir";
import { PAGINA } from "./contenido";
import { CIERRE, PORTADA } from "./secciones";
import { useLocal } from "./useLocal";

export type Capitulo = { id: string; numero: string; titulo: string };

/** The last section she read and the furthest one she reached. */
type Lectura = { ultimo: number; lejos: number };
const SIN_LEER: Lectura = { ultimo: 0, lejos: -1 };
const esLectura = (dato: unknown): dato is Lectura =>
  Boolean(dato) && typeof (dato as Lectura).ultimo === "number" && typeof (dato as Lectura).lejos === "number";

const PRACTICA = "dia";
/** Staying this long on a section counts as reading it: passing by on the way to another one does not. */
const LECTURA_MS = 2500;

function irA(id: string) {
  document.getElementById(id)?.scrollIntoView({ block: "start" });
}

/**
 * Moves through the roadmap with the thumb: a bar at the bottom with the current section, its
 * progress and a button to the next one; tapping the name opens the index. On the cover it starts
 * the tour, or goes back to where she left it. Hidden at the end, where the next step has its button.
 */
export function BarraCapitulos({ capitulos, codigo }: { capitulos: Capitulo[]; codigo: string }) {
  const [donde, setDonde] = useState<string>(PORTADA);
  const [lectura, guardar] = useLocal(`roadmap-lectura-${codigo}`, SIN_LEER, esLectura);
  const indice = useRef<HTMLDialogElement>(null);
  const { barra } = PAGINA;

  const actual = capitulos.findIndex((c) => c.id === donde);

  // The section crossing the middle of the screen is the current one.
  useEffect(() => {
    const vigia = new IntersectionObserver(
      (entradas) => {
        const entra = entradas.find((e) => e.isIntersecting);
        if (entra) setDonde(entra.target.id);
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const id of [PORTADA, ...capitulos.map((c) => c.id), CIERRE]) {
      const seccion = document.getElementById(id);
      if (seccion) vigia.observe(seccion);
    }
    return () => vigia.disconnect();
  }, [capitulos]);

  const { ultimo, lejos } = lectura;
  useEffect(() => {
    if (actual >= 0 && actual !== ultimo) guardar({ ultimo: actual, lejos: Math.max(lejos, actual) });
    else if (actual > lejos) guardar({ ultimo: actual, lejos: actual });
  }, [actual, ultimo, lejos, guardar]);

  // For the team panel: how far she read.
  const contado = useRef(-1);
  useEffect(() => {
    if (donde === PORTADA) return;
    const espera = window.setTimeout(() => {
      if (donde === CIERRE) medir({ codigo, tipo: "termino" });
      else if (actual > contado.current) {
        contado.current = actual;
        medir({ codigo, tipo: "capitulo", detalle: `${actual + 1}-${capitulos.length}` });
      }
    }, LECTURA_MS);
    return () => window.clearTimeout(espera);
  }, [donde, actual, codigo, capitulos.length]);

  const elegir = useCallback((id: string) => {
    indice.current?.close();
    // Once the sheet is closed, so focus going back to the bar does not stop the scroll.
    requestAnimationFrame(() => irA(id));
  }, []);

  const enPortada = donde === PORTADA;
  const sigue = enPortada && ultimo > 0 ? capitulos[ultimo] : undefined;
  const destino = enPortada ? (sigue ?? capitulos[0]).id : (capitulos[actual + 1]?.id ?? CIERRE);

  return (
    <>
      <nav
        aria-label={barra.indice}
        inert={donde === CIERRE}
        className={`barra-capitulos fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] print:hidden ${donde === CIERRE ? "barra-oculta" : ""}`}
      >
        {enPortada ? (
          <button
            type="button"
            onClick={() => irA(destino)}
            className="pointer-events-auto flex min-h-14 w-full max-w-[26rem] items-center justify-between gap-3 rounded-full bg-tinta py-2 pl-6 pr-2 text-left text-crema shadow-[0_10px_30px_rgba(28,36,48,0.35)]"
          >
            <span className="min-w-0">
              <span className="block font-semibold leading-tight">{sigue ? barra.seguir : barra.empezar}</span>
              {sigue && (
                <span className="block truncate text-[13px] text-linea">
                  {sigue.numero} · {sigue.titulo}
                </span>
              )}
            </span>
            <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-acento">
              <ArrowDown className="h-5 w-5" strokeWidth={2.2} />
            </span>
          </button>
        ) : (
          <div className="pointer-events-auto relative flex w-full max-w-[26rem] items-center gap-1 overflow-hidden rounded-full bg-tinta p-2 text-crema shadow-[0_10px_30px_rgba(28,36,48,0.35)]">
            <span
              aria-hidden
              className="absolute inset-y-0 left-0 w-full origin-left bg-crema/10 transition-transform duration-500"
              style={{ transform: `scaleX(${(actual + 1) / capitulos.length})` }}
            />
            <button
              type="button"
              aria-haspopup="dialog"
              aria-label={`${barra.abrirIndice}. ${capitulos[actual]?.titulo ?? ""}`}
              onClick={() => indice.current?.showModal()}
              className="relative flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-full pl-3 text-left"
            >
              <List aria-hidden className="h-5 w-5 shrink-0 text-cielo" strokeWidth={2.2} />
              <span className="min-w-0 truncate text-[15px] font-semibold">
                <span className="mr-2 tabular-nums text-cielo">
                  {capitulos[actual]?.numero}/{capitulos.length}
                </span>
                {capitulos[actual]?.titulo}
              </span>
            </button>
            <button
              type="button"
              aria-label={barra.siguiente}
              onClick={() => irA(destino)}
              className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-acento"
            >
              <ArrowDown aria-hidden className="h-5 w-5" strokeWidth={2.2} />
            </button>
          </div>
        )}
      </nav>

      <dialog
        ref={indice}
        aria-labelledby="indice-titulo"
        // A tap outside the sheet lands on the dialog itself.
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="hoja-indice bg-papel p-0 text-tinta backdrop:bg-[#11161d]/60 print:hidden"
      >
        <div className="flex max-h-[85dvh] flex-col">
          <div className="flex items-center justify-between gap-4 px-5 pb-3 pt-4">
            <h2 id="indice-titulo" className="font-display text-xl font-black">
              {barra.indice}
            </h2>
            <button
              type="button"
              aria-label={barra.cerrar}
              onClick={() => indice.current?.close()}
              className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full"
            >
              <X aria-hidden className="h-5 w-5" strokeWidth={2.2} />
            </button>
          </div>
          <ol className="overflow-y-auto overscroll-contain border-t border-linea px-3 py-2">
            {capitulos.map((c, i) => (
              <li key={c.id}>
                <button
                  type="button"
                  aria-current={i === actual ? "location" : undefined}
                  onClick={() => elegir(c.id)}
                  className={`flex min-h-12 w-full items-center gap-3.5 rounded-xl px-3 text-left text-[16px] ${i === actual ? "bg-cielo font-semibold" : ""}`}
                >
                  <span aria-hidden className="w-6 shrink-0 text-[13px] font-semibold tabular-nums text-acento">
                    {c.numero}
                  </span>
                  <span className="flex-1">{c.titulo}</span>
                  {i <= lejos && i !== actual && <Check aria-hidden className="h-4 w-4 shrink-0 text-gris" strokeWidth={2.6} />}
                </button>
              </li>
            ))}
          </ol>
          <div className="border-t border-linea p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]">
            <button
              type="button"
              onClick={() => elegir(PRACTICA)}
              className="flex min-h-13 w-full items-center justify-center gap-2.5 rounded-full bg-acento px-5 font-semibold text-white"
            >
              <PenLine aria-hidden className="h-4 w-4" strokeWidth={2.2} />
              {barra.practica}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
