"use client";

import type { ReactNode } from "react";
import { BOTON } from "./contenido";
import { abrirRegistro } from "./ModalRegistro";

/**
 * Botón de reserva: abre el pop-up con el formulario, sin mover la página.
 * Es un <button> y no un enlace «#inscripcion»: el scroll suave (Lenis) toma los
 * enlaces a anclas y bajaba hasta la ficha aunque el pop-up ya se hubiera abierto.
 */
export function BotonReserva({
  children = BOTON,
  chico = false,
  className = "",
}: {
  children?: ReactNode;
  chico?: boolean;
  className?: string;
}) {
  const tamano = chico
    ? "whitespace-nowrap rounded-lg px-3 py-2 text-[11px] tracking-[0.08em] sm:px-5 sm:py-3 sm:text-[13px]"
    : "rounded-[10px] px-8 py-5 text-sm tracking-[0.1em] sm:px-11 sm:text-[15px]";
  return (
    <button
      type="button"
      onClick={abrirRegistro}
      className={`inline-flex cursor-pointer items-center justify-center bg-tinta font-semibold uppercase text-white transition hover:-translate-y-0.5 hover:bg-black ${tamano} ${className}`}
    >
      {children}
    </button>
  );
}
