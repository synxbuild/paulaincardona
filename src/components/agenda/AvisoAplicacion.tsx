"use client";

import { AvisoMail } from "@/components/aplicar/AvisoMail";
import { AVISO_AGENDA } from "@/components/aplicar/contenido";
import { useAplicacion } from "@/components/aplicar/useAplicacion";

/** On /agenda, only for who comes from the form: her application arrived, and what is left to do. */
export function AvisoAplicacion() {
  const aplicacion = useAplicacion();
  if (aplicacion?.destino !== "agenda") return null;
  return (
    <div role="status" className="mx-auto mt-6 flex max-w-[34rem] flex-col items-center text-center lg:mx-0 lg:items-start lg:text-left">
      <p className="font-display text-lg font-bold text-acento">{AVISO_AGENDA.titulo}</p>
      <p className="mt-1 text-[15px] leading-relaxed text-texto">{AVISO_AGENDA.texto}</p>
      <AvisoMail className="mt-4" />
    </div>
  );
}
