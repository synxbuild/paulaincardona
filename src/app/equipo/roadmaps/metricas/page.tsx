import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { Barra } from "@/components/equipo/Barra";
import { Entrada } from "@/components/equipo/Entrada";
import { MetricasRoadmap } from "@/components/equipo/MetricasRoadmap";
import { Vacio } from "@/components/equipo/piezas";
import { haySesion, panelConfigurado } from "@/lib/panel-sesion";
import { leerPedidos } from "../datos";

export const metadata: Metadata = {
  title: "Métricas del roadmap · Panel de Paula Incardona",
  robots: { index: false, follow: false },
};

// The roadmap requests all together: mails, reading and what came after.
export default function MetricasRoadmapPage() {
  return (
    <Suspense fallback={<div aria-hidden className="min-h-dvh" />}>
      <Contenido />
    </Suspense>
  );
}

async function Contenido() {
  await io();
  if (!(await haySesion())) return <Entrada configurado={panelConfigurado()} />;
  const { leads, pedidos, conversiones, dia, completo, sinAtender } = await leerPedidos();
  return (
    <div className="flex h-dvh flex-col md:flex-row">
      <Barra sinAtender={sinAtender} />
      {leads ? (
        <MetricasRoadmap pedidos={pedidos} conversiones={conversiones} hoy={dia} completo={completo} />
      ) : (
        <Vacio titulo="No se pudieron leer los pedidos" texto="Probá de nuevo en unos segundos. No se perdió nada." />
      )}
    </div>
  );
}
