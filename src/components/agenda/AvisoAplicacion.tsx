"use client";

import { AVISO_AGENDA, AVISO_AGENDA_ROADMAP } from "@/components/aplicar/venta";
import { useAplicacion } from "@/components/aplicar/useAplicacion";

/** On /agenda, only for who comes from a form: her application (or Instagram's gift) arrived, and what is left to do. */
export function AvisoAplicacion() {
  const aplicacion = useAplicacion();
  if (aplicacion?.destino !== "agenda") return null;
  const aviso = aplicacion.roadmap ? AVISO_AGENDA_ROADMAP : AVISO_AGENDA;
  return (
    <div role="status" className="mx-auto mt-6 flex max-w-[34rem] flex-col items-center text-center lg:mx-0 lg:items-start lg:text-left">
      <p className="font-display text-lg font-bold text-acento">{aviso.titulo}</p>
      <p className="mt-1 text-[15px] leading-relaxed text-texto">{aviso.texto}</p>
    </div>
  );
}
