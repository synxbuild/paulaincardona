"use client";

import { useEffect } from "react";
import { useAplicacion } from "@/components/aplicar/useAplicacion";
import { medir } from "@/lib/medir";
import { CalendarioCalendly } from "./CalendarioCalendly";
import { CalendarioGhl } from "./CalendarioGhl";
import { CALENDLY } from "./contenido";

/**
 * The booking calendar: the one her application names (CALENDLY_MENOS_500, or the queue's pick for USD 500+, both decided
 * when she applied), else the first of the queue (someone who opens /agenda without applying), or GoHighLevel if there is none.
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
  const url = aplicacion?.calendario || CALENDLY[0].link;
  return <CalendarioCalendly url={url} aplicacion={aplicacion} />;
}
