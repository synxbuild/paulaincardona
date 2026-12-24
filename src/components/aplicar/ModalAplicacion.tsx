"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { pedirRoadmap, pedirRoadmapInstagram } from "@/app/aplicar/acciones";
import { MODAL } from "./contenido";
import { FormularioAplicacion } from "./FormularioAplicacion";
import { PREGUNTAS_ROADMAP, PREGUNTAS_ROADMAP_IG } from "./preguntas";

/** Event any «apply» button sends to open the pop-up. */
export const ABRIR_APLICACION = "abrir-aplicacion";

export function abrirAplicacion() {
  window.dispatchEvent(new Event(ABRIR_APLICACION));
}

/**
 * Pop-up with the form of the roadmap, step by step. Native <dialog>: closes with Esc, the X or a tap outside,
 * and the page behind does not scroll. Closing keeps the answers: reopening resumes where it was.
 * `instagram`: Instagram's gift, which also asks the investment and sends her to book her call.
 */
export function ModalAplicacion({ instagram = false }: { instagram?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    const abrir = () => {
      if (dialogo.open) return;
      dialogo.showModal();
      document.documentElement.style.overflow = "hidden";
    };
    const alCerrar = () => {
      document.documentElement.style.overflow = "";
    };
    window.addEventListener(ABRIR_APLICACION, abrir);
    dialogo.addEventListener("close", alCerrar);
    return () => {
      window.removeEventListener(ABRIR_APLICACION, abrir);
      dialogo.removeEventListener("close", alCerrar);
      // Submitting redirects and unmounts the open dialog without a "close": unlock the scroll here too.
      alCerrar();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="titulo-aplicacion"
      data-lenis-prevent
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="modal-registro m-auto w-[min(100%-1.5rem,32rem)] max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain rounded-[20px] border border-tinta bg-papel p-0 text-tinta shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop:bg-[#11161d]/65 backdrop:backdrop-blur-[3px]"
    >
      <div className="relative px-5 pb-6 pt-7 sm:px-7 sm:pb-7">
        <button
          type="button"
          onClick={() => ref.current?.close()}
          aria-label="Cerrar"
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-gris transition hover:bg-tinta/10 hover:text-tinta"
        >
          <X className="h-5 w-5" strokeWidth={1.8} />
        </button>

        <p className="text-center font-manuscrita text-[2.1rem] leading-none text-acento">{MODAL.manuscrita}</p>
        <h2 id="titulo-aplicacion" className="mt-1 text-center font-display text-[1.6rem] font-black leading-tight">
          {MODAL.titulo}
        </h2>

        <div className="mt-5">
          <FormularioAplicacion
            preguntas={instagram ? PREGUNTAS_ROADMAP_IG : PREGUNTAS_ROADMAP}
            textos={MODAL}
            accion={instagram ? pedirRoadmapInstagram : pedirRoadmap}
          />
        </div>
      </div>
    </dialog>
  );
}
