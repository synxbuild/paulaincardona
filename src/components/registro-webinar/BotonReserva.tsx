"use client";

import { ArrowRight } from "lucide-react";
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
  // The small one lives in the fixed header: shine only, no pulsing halo, so it doesn't distract while scrolling.
  const tamano = chico
    ? "whitespace-nowrap rounded-lg px-3 py-2 text-[11px] tracking-[0.08em] shadow-[0_6px_16px_rgb(107_79_58/0.3)] sm:px-5 sm:py-3 sm:text-[13px]"
    : "halo-cafe gap-3 rounded-[10px] px-8 py-5 text-sm tracking-[0.1em] shadow-[0_10px_24px_rgb(107_79_58/0.35)] sm:px-11 sm:text-[15px]";
  return (
    <button
      type="button"
      onClick={abrirRegistro}
      className={`group relative inline-flex cursor-pointer items-center justify-center overflow-hidden bg-gradient-to-br from-[#8b6548] via-acento to-[#4e3929] font-semibold uppercase text-white ring-1 ring-inset ring-white/15 transition hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 ${tamano} ${className}`}
    >
      {/* Soft top highlight: gives the button volume, like light hitting leather. */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/15 to-transparent" />
      {/* Soft reflection that sweeps across every few seconds. */}
      <span aria-hidden className="reflejo" />
      <span className="relative">{children}</span>
      {!chico && (
        <ArrowRight aria-hidden className="empuja relative h-5 w-5 shrink-0 transition group-hover:translate-x-1" strokeWidth={2.2} />
      )}
    </button>
  );
}
