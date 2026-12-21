"use client";

import { useEffect } from "react";
import { repartir } from "@/components/aplicar/contenido";
import { useAplicacion } from "@/components/aplicar/useAplicacion";
import { medir } from "@/lib/medir";
import { CalendarioCalendly } from "./CalendarioCalendly";
import { CalendarioGhl } from "./CalendarioGhl";
import { CALENDLY } from "./contenido";

/**
 * The booking calendar: the one her application names (CALENDLY_MENOS_500), else the Calendly of the closer this person
 * gets (contenido.ts), or GoHighLevel if there is none.
 */
export function Calendario() {
  const aplicacion = useAplicacion();
  const lead = aplicacion?.evento;
  useEffect(() => {
    if (aplicacion !== undefined) medir({ lead, tipo: "calendario" });
  }, [aplicacion, lead]);

  if (CALENDLY.length === 0) return <CalendarioGhl />;
  // Waits for her details, so the calendar loads once and already filled in.
  if (aplicacion === undefined) return <div aria-hidden className="h-[700px]" />;
  const url = aplicacion?.calendario || repartir(CALENDLY.map((c) => c.link), aplicacion?.codigo ?? "");
  return <CalendarioCalendly url={url} aplicacion={aplicacion} />;
}
