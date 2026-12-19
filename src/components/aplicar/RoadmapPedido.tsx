"use client";

import { AvisoMail } from "./AvisoMail";
import { ENVIADA } from "./contenido";
import { useAplicacion } from "./useAplicacion";

/** On /aplicar-roadmap/enviada: where the roadmap arrives. Reading the application here is what fires the pixel Lead. */
export function RoadmapPedido() {
  useAplicacion();
  return (
    <div className="flex w-full flex-col items-center">
      <AvisoMail className="mt-8" />
      <p className="mt-6 max-w-[32rem] text-[17px] leading-relaxed text-texto">{ENVIADA.texto}</p>
    </div>
  );
}
