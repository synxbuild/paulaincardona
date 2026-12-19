"use client";

import { PenLine } from "lucide-react";
import { Manuscrita } from "@/components/registro-webinar/ui";
import { medir } from "@/lib/medir";
import { PAGINA } from "./contenido";
import { useHitos } from "./useHitos";

const FECHA = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long", year: "numeric" });

/** She signs her decision with a tap: her name, handwritten, and the day. Kept on this device. */
export function Compromiso({ nombre, codigo }: { nombre: string; codigo: string }) {
  const [hitos, guardar] = useHitos(`roadmap-firma-${codigo}`);
  const { boton, firma, papel } = PAGINA.decision;

  return (
    <div aria-live="polite" className="mt-9 flex min-h-[8.5rem] flex-col items-center justify-center">
      {hitos.firma ? (
        <div className="entra">
          <Manuscrita className="!text-[4rem] leading-none text-cielo">{nombre}</Manuscrita>
          <p className="mt-1 border-t border-crema/40 pt-3 text-sm text-linea">
            {firma} {hitos.firma}
          </p>
        </div>
      ) : (
        <>
          <button
            type="button"
            onClick={() => {
              guardar({ firma: FECHA.format(new Date()) });
              medir({ codigo, tipo: "firma" });
            }}
            className="inline-flex min-h-14 items-center gap-3 rounded-[10px] bg-[linear-gradient(135deg,#a12323,#721010,#4a0909)] px-8 text-[13px] font-semibold uppercase tracking-[0.16em] text-crema shadow-[0_10px_24px_-12px_rgba(114,16,16,.7)] transition hover:brightness-110 print:hidden"
          >
            <PenLine aria-hidden className="h-5 w-5 text-crema" strokeWidth={2.2} />
            {boton}
          </button>
          <p className="hidden w-[24rem] border-b border-crema/50 pb-1 text-left text-sm text-linea print:block">{papel}</p>
        </>
      )}
    </div>
  );
}
