"use client";

import { repartir } from "@/components/aplicar/contenido";
import { useAplicacion } from "@/components/aplicar/useAplicacion";
import { CalendarioCalendly } from "./CalendarioCalendly";
import { CalendarioGhl } from "./CalendarioGhl";
import { CALENDLY } from "./contenido";

/** The booking calendar: the Calendly of the closer this person gets (contenido.ts), or GoHighLevel if there is none. */
export function Calendario() {
  const aplicacion = useAplicacion();
  if (CALENDLY.length === 0) return <CalendarioGhl />;
  // Waits for her details, so the calendar loads once and already filled in.
  if (aplicacion === undefined) return <div aria-hidden className="h-[700px]" />;
  return <CalendarioCalendly url={repartir(CALENDLY, aplicacion?.codigo ?? "")} aplicacion={aplicacion} />;
}
