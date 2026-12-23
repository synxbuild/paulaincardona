import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { Barra } from "@/components/equipo/Barra";
import { Entrada } from "@/components/equipo/Entrada";
import { Roadmaps } from "@/components/equipo/Roadmaps";
import { conversionDe } from "@/components/equipo/entrega-roadmap";
import { armarLead } from "@/components/equipo/lead";
import { Vacio } from "@/components/equipo/piezas";
import { TOPE, hoy, leerCompras, leerFichas } from "@/lib/panel";
import { haySesion, panelConfigurado } from "@/lib/panel-sesion";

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
  const [fichas, compras] = await Promise.all([leerFichas(), leerCompras()]);
  const dia = hoy();
  const leads = fichas?.map((f) => armarLead(f, dia, compras));
  const pedidos = leads?.filter((l) => l.delRoadmap) ?? [];
  // The same person may also have applied to the program (and bought) with that email: see conversionDe.
  const conversiones = Object.fromEntries(pedidos.map((l) => [l.id, conversionDe(l, leads ?? [])]));
  return (
    <div className="flex h-dvh flex-col md:flex-row">
      <Barra sinAtender={leads?.filter((l) => l.programa && l.estado === "nueva").map(({ id, nombre, inversion, asignada }) => ({ id, nombre, inversion, asignada })) ?? null} />
      {leads ? (
        <Roadmaps pedidos={pedidos} conversiones={conversiones} completo={leads.length < TOPE} />
      ) : (
        <Vacio titulo="No se pudieron leer los pedidos" texto="Probá de nuevo en unos segundos. No se perdió nada." />
      )}
    </div>
  );
}
