"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { PenLine } from "lucide-react";
import { medir } from "@/lib/medir";
import { PAGINA } from "./contenido";
import { SelloDeLacre } from "./SelloDeLacre";
import { useHitos } from "./useHitos";

const FECHA = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long", year: "numeric" });

/**
 * She signs her decision with a tap: a sheet of paper, her name in ink, the day and Paula's wax seal.
 * Kept on this device. It only plays when she signs; after that the sheet is there, sealed.
 */
export function Compromiso({ nombre, codigo }: { nombre: string; codigo: string }) {
  const [hitos, guardar] = useHitos(`roadmap-firma-${codigo}`);
  const [recien, setRecien] = useState(false);
  const { boton, firma, papel } = PAGINA.decision;

  return (
    <div aria-live="polite" className="mt-9 flex min-h-[8.5rem] flex-col items-center justify-center">
      {hitos.firma ? (
        <Firmado nombre={nombre} texto={firma} fecha={hitos.firma} recien={recien} />
      ) : (
        <>
          <button
            type="button"
            onClick={() => {
              setRecien(true);
              guardar({ firma: FECHA.format(new Date()) });
              medir({ codigo, tipo: "firma" });
            }}
            className="inline-flex min-h-14 items-center gap-3 rounded-[10px] bg-[linear-gradient(135deg,#a12323,#721010,#4a0909)] px-8 text-[13px] font-semibold uppercase tracking-[0.16em] text-crema shadow-[0_10px_24px_-12px_rgba(114,16,16,.7)] transition hover:brightness-110 print:hidden"
          >
            <PenLine aria-hidden className="h-5 w-5 text-crema" strokeWidth={2.2} />
            {boton}
          </button>
          <p className="hidden w-[24rem] border-b border-tinta/50 pb-1 text-left text-sm text-gris print:block">{papel}</p>
        </>
      )}
    </div>
  );
}

/** Styles and the order of the movement: «The signed sheet», in mini-app.css. */
function Firmado({ nombre, texto, fecha, recien }: { nombre: string; texto: string; fecha: string; recien: boolean }) {
  const hoja = useRef<HTMLDivElement>(null);

  // The sheet is taller than the button it replaces: on a phone the seal could land below the screen.
  useEffect(() => {
    if (!recien) return;
    const quieta = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    hoja.current?.scrollIntoView({ block: "nearest", behavior: quieta ? "auto" : "smooth" });
  }, [recien]);

  return (
    <div ref={hoja} className={`firma ${recien ? "firma-recien" : ""}`}>
      <div className="firma-papel">
        <p className="firma-nombre font-manuscrita" style={{ "--largo": nombre.length } as CSSProperties}>
          {nombre}
        </p>
        <svg viewBox="0 0 240 34" aria-hidden className="firma-rubrica">
          <path pathLength={1} d="M4 20C58 7 142 3 214 9C238 11 240 21 220 22C176 24 112 19 52 31" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
        <p className="firma-fecha font-bajada">
          {texto} <strong>{fecha}</strong>
        </p>
        <span aria-hidden className="firma-sello">
          <SelloDeLacre className="w-full" />
        </span>
      </div>
    </div>
  );
}
