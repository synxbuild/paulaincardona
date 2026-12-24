import type { Metadata } from "next";
import { Suspense } from "react";
import { io } from "next/cache";
import { Barra } from "@/components/equipo/Barra";
import { Entrada } from "@/components/equipo/Entrada";
import { Ingresos } from "@/components/equipo/Ingresos";
import { armarLead } from "@/components/equipo/lead";
import { UUID, armarFila, leerCorreo, leerTelefono } from "@/components/equipo/ingreso";
import { armarVencimientos } from "@/components/equipo/vencimientos";
import { tiendupConfigurado } from "@/lib/tiendup";
import { hoy, leerCompras, leerFichas, leerIngresos } from "@/lib/panel";
import { haySesion, panelConfigurado } from "@/lib/panel-sesion";

export const metadata: Metadata = {
  title: "Ingresos · Panel de Paula Incardona",
  robots: { index: false, follow: false },
};

// Every payment, from Whop and loaded by hand, and the way to add the ones that did not come through Whop. Setup: docs/panel-equipo.md
export default function IngresosPage({ searchParams }: PageProps<"/equipo/ingresos">) {
  return (
    <Suspense fallback={<div aria-hidden className="min-h-dvh" />}>
      <Contenido buscar={searchParams} />
    </Suspense>
  );
}

async function Contenido({ buscar }: { buscar: PageProps<"/equipo/ingresos">["searchParams"] }) {
  await io();
  if (!(await haySesion())) return <Entrada configurado={panelConfigurado()} />;
  const [fichas, compras, ingresos] = await Promise.all([leerFichas(), leerCompras(), leerIngresos()]);
  const dia = hoy();
  const leads = fichas?.map((f) => armarLead(f, dia, compras));
  const nombres = new Map((fichas ?? []).map((f) => [f.id, f.nombre]));
  const telefonos = new Map((fichas ?? []).map((f) => [f.id, f.telefono]));
  // The sheet of a lead sends her mail, name and phone here already filled in.
  const { email, nombre, telefono, lead } = await buscar;
  const inicial = {
    emailInicial: (typeof email === "string" && leerCorreo(email)) || "",
    telefonoInicial: (typeof telefono === "string" && leerTelefono(telefono)) || "",
    nombreInicial: typeof nombre === "string" ? nombre.slice(0, 100) : "",
    // Only a lead that exists: its payment stays in its sheet whatever mail is typed.
    leadInicial: typeof lead === "string" && UUID.test(lead) && nombres.has(lead) ? lead : "",
  };
  return (
    <div className="flex h-dvh flex-col md:flex-row">
      <Barra sinAtender={leads?.filter((l) => l.programa && l.estado === "nueva").map(({ id, nombre, inversion, asignada }) => ({ id, nombre, inversion, asignada })) ?? null} />
      <div className="relative min-h-0 min-w-0 flex-1 overflow-y-auto">
        <Ingresos
          // Another person, another form.
          key={Object.values(inicial).join("|")}
          filas={ingresos?.map((c) => armarFila(c, nombres, telefonos)) ?? null}
          terminan={armarVencimientos(compras ?? [], nombres, dia)}
          tiendup={tiendupConfigurado()}
          hoy={dia}
          {...inicial}
          leadNombre={inicial.leadInicial ? (nombres.get(inicial.leadInicial) ?? "") : ""}
        />
      </div>
    </div>
  );
}
