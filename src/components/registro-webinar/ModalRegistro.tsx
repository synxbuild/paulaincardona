"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { EVENTO, FICHA } from "./contenido";
import { FormularioRegistro } from "./FormularioRegistro";

/** Nombre del aviso que abre el pop-up. Lo manda cualquier botón de reserva. */
export const ABRIR_REGISTRO = "abrir-registro";

export function abrirRegistro() {
  window.dispatchEvent(new Event(ABRIR_REGISTRO));
}

/**
 * Pop-up con el formulario de registro. Usa <dialog> nativo: se cierra con Esc,
 * con la X o tocando afuera, y mientras está abierto el resto de la página no se mueve.
 */
export function ModalRegistro() {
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
    window.addEventListener(ABRIR_REGISTRO, abrir);
    dialogo.addEventListener("close", alCerrar);
    return () => {
      window.removeEventListener(ABRIR_REGISTRO, abrir);
      dialogo.removeEventListener("close", alCerrar);
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="titulo-registro"
      data-lenis-prevent
      // Tocar el fondo oscuro (fuera de la tarjeta) cierra el pop-up.
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="modal-registro m-auto w-[min(100%-1.5rem,30rem)] max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain rounded-[20px] border border-tinta bg-papel p-0 text-tinta shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop:bg-[#1c1916]/65 backdrop:backdrop-blur-[3px]"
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

        <p className="text-center font-manuscrita text-[2.1rem] leading-none">{FICHA.subtitulo}</p>
        <h2 id="titulo-registro" className="mt-1 text-center font-display text-[1.75rem] font-black leading-tight">
          Reservá tu lugar gratis
        </h2>
        <p className="mt-2 text-center text-xs font-semibold uppercase tracking-[0.16em] text-gris">
          ✦ {EVENTO.fechasLargas} · En vivo ✦
        </p>

        <div className="mt-6">
          <FormularioRegistro />
        </div>
      </div>
    </dialog>
  );
}
