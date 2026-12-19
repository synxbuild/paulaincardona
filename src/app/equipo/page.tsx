import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { Entrada } from "@/components/equipo/Entrada";
import { Tablero, type FichaVisible } from "@/components/equipo/Tablero";
import { TOPE, leerFichas } from "@/lib/panel";
import { haySesion, panelConfigurado } from "@/lib/panel-sesion";
import { linkChat } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Panel del equipo · Paula Incardona",
  robots: { index: false, follow: false },
};

// Internal panel: the applications of /aplicar with their answers, for the team. Setup: docs/panel-equipo.md
export default function EquipoPage() {
  return (
    <Suspense fallback={<div aria-hidden className="min-h-screen" />}>
      <Contenido />
    </Suspense>
  );
}

async function Contenido() {
  // The session reads the clock and the list comes from Supabase: nothing here can be prepared ahead.
  await io();
  if (!(await haySesion())) return <Entrada configurado={panelConfigurado()} />;
  const fichas = await leerFichas();
  const visibles = fichas?.map((ficha): FichaVisible => ({
    ...ficha,
    // Formatted here: the phone and the server write dates differently, and React would complain.
    cuando: CUANDO.format(new Date(ficha.fecha)),
    chat: linkChat(ficha.telefono),
  }));
  return <Tablero fichas={visibles ?? null} completo={(visibles?.length ?? 0) < TOPE} />;
}

const CUANDO = new Intl.DateTimeFormat("es-AR", {
  timeZone: "America/Argentina/Buenos_Aires",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
