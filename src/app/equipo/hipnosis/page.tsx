import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { headers } from "next/headers";
import { Barra } from "@/components/equipo/Barra";
import { Entrada } from "@/components/equipo/Entrada";
import { PanelHipnosis } from "@/components/equipo/PanelHipnosis";
import { Vacio } from "@/components/equipo/piezas";
import { leerAlumnas } from "@/lib/hipnosis-alumnas";
import { sitioPublico } from "@/lib/hipnosis-sitio";
import { haySesion, panelConfigurado } from "@/lib/panel-sesion";

export const metadata: Metadata = {
  title: "Hipnosis · Panel de Paula Incardona",
  robots: { index: false, follow: false },
};

// Every student of the USD 777 plan and up: what she answered and how far her personalized hypnosis got. docs/hipnosis.md
export default function HipnosisEquipoPage() {
  return (
    <Suspense fallback={<div aria-hidden className="min-h-dvh" />}>
      <Contenido />
    </Suspense>
  );
}

async function Contenido() {
  await io();
  if (!(await haySesion())) return <Entrada configurado={panelConfigurado()} />;
  const datos = await leerAlumnas(sitioPublico((await headers()).get("host")));
  const sinAtender = datos?.leads.filter((l) => l.programa && l.estado === "nueva").map(({ id, nombre, inversion, asignada }) => ({ id, nombre, inversion, asignada })) ?? null;
  return (
    <div className="flex h-dvh flex-col md:flex-row">
      <Barra sinAtender={sinAtender} />
      {datos ? (
        <PanelHipnosis
          alumnas={datos.alumnas}
          sinTabla={datos.sinTabla}
          incompleta={datos.incompleta}
          mails={{
            audio: Boolean(process.env.MAILERLITE_API_KEY && process.env.MAILERLITE_GROUP_ID_HIPNOSIS),
            formulario: Boolean(process.env.MAILERLITE_API_KEY && process.env.MAILERLITE_GROUP_ID_HIPNOSIS_FORMULARIO),
          }}
        />
      ) : (
        <Vacio titulo="No se pudo leer la lista" texto="Probá de nuevo en unos segundos. No se perdió nada." />
      )}
    </div>
  );
}
