import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { Barra } from "@/components/equipo/Barra";
import { Entrada } from "@/components/equipo/Entrada";
import { Leads } from "@/components/equipo/Leads";
import { armarLead } from "@/components/equipo/lead";
import { Vacio } from "@/components/equipo/piezas";
import { TOPE, hoy, leerFichas } from "@/lib/panel";
import { panelConfigurado, quienEntro } from "@/lib/panel-sesion";

export const metadata: Metadata = {
  title: "Leads · Panel de Paula Incardona",
  robots: { index: false, follow: false },
};

// The closers' CRM: every application of /aplicar, what they did next and the follow-up. Setup: docs/panel-equipo.md
export default function EquipoPage() {
  return (
    <Suspense fallback={<div aria-hidden className="min-h-dvh" />}>
      <Contenido />
    </Suspense>
  );
}

async function Contenido() {
  // The session reads the clock and the list comes from Supabase: nothing here can be prepared ahead.
  await io();
  const quien = await quienEntro();
  if (!quien) return <Entrada configurado={panelConfigurado()} />;
  const fichas = await leerFichas();
  const dia = hoy();
  return (
    <div className="flex h-dvh flex-col">
      <Barra quien={quien} />
      {fichas ? (
        <Leads leads={fichas.map((f) => armarLead(f, dia))} quien={quien} completo={fichas.length < TOPE} />
      ) : (
        <Vacio titulo="No se pudieron leer los leads" texto="Probá de nuevo en unos segundos. No se perdió nada." />
      )}
    </div>
  );
}
