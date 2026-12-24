import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { Barra } from "@/components/equipo/Barra";
import { Entrada } from "@/components/equipo/Entrada";
import { Metricas } from "@/components/equipo/Metricas";
import { armarLead } from "@/components/equipo/lead";
import { Vacio } from "@/components/equipo/piezas";
import { estadoDeLaCola } from "@/lib/calendly";
import { hoy, leerCompras, leerEmbudo, leerFichas } from "@/lib/panel";
import { haySesion, panelConfigurado } from "@/lib/panel-sesion";

export const metadata: Metadata = {
  title: "Métricas · Panel de Paula Incardona",
  robots: { index: false, follow: false },
};

// All the leads together: where they come from, what they want, who closes and how much was sold.
export default function MetricasPage() {
  return (
    <Suspense fallback={<div aria-hidden className="min-h-dvh" />}>
      <Contenido />
    </Suspense>
  );
}

async function Contenido() {
  await io();
  if (!(await haySesion())) return <Entrada configurado={panelConfigurado()} />;
  const [fichas, embudo, compras, cola] = await Promise.all([leerFichas(), leerEmbudo(), leerCompras(), estadoDeLaCola()]);
  const dia = hoy();
  const leads = fichas?.map((f) => armarLead(f, dia, compras));
  return (
    <div className="flex h-dvh flex-col md:flex-row">
      <Barra sinAtender={leads?.filter((l) => l.programa && l.estado === "nueva").map(({ id, nombre, inversion, asignada }) => ({ id, nombre, inversion, asignada })) ?? null} />
      {leads ? (
        <div className="relative min-h-0 min-w-0 flex-1 overflow-y-auto">
          <Metricas leads={leads.filter((l) => l.programa)} embudo={embudo} compras={(compras ?? []).filter((c) => !c.aplicacion)} cola={{ ...cola, hoy: dia }} hoy={dia} />
        </div>
      ) : (
        <Vacio titulo="No se pudieron leer los datos" texto="Probá de nuevo en unos segundos. No se perdió nada." />
      )}
    </div>
  );
}
