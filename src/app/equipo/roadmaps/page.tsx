import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { Barra } from "@/components/equipo/Barra";
import { Entrada } from "@/components/equipo/Entrada";
import { Roadmaps } from "@/components/equipo/Roadmaps";
import { Vacio } from "@/components/equipo/piezas";
import { haySesion, panelConfigurado } from "@/lib/panel-sesion";
import { leerPedidos } from "./datos";

export const metadata: Metadata = {
  title: "Roadmaps · Panel de Paula Incardona",
  robots: { index: false, follow: false },
};

// Everyone who asked for the gift roadmap: whether the mail went out, whether she opened it and how far she got.
export default function RoadmapsPage() {
  return (
    <Suspense fallback={<div aria-hidden className="min-h-dvh" />}>
      <Contenido />
    </Suspense>
  );
}

async function Contenido() {
  await io();
  if (!(await haySesion())) return <Entrada configurado={panelConfigurado()} />;
  const { leads, pedidos, conversiones, completo, sinAtender } = await leerPedidos();
  return (
    <div className="flex h-dvh flex-col md:flex-row">
      <Barra sinAtender={sinAtender} />
      {leads ? (
        <Roadmaps pedidos={pedidos} conversiones={conversiones} completo={completo} />
      ) : (
        <Vacio titulo="No se pudieron leer los pedidos" texto="Probá de nuevo en unos segundos. No se perdió nada." />
      )}
    </div>
  );
}
