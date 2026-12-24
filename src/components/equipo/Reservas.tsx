"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { Bookmark, Banknote } from "lucide-react";
import { elegirTicketDeReserva } from "@/app/equipo/acciones";
import { TICKETS, enPesos, type Ticket } from "./contenido";
import type { Lead, Reserva } from "./lead";
import { ALTO, CAMPO } from "./piezas";

/** What the lead paid in Whop to keep her place, at the top of the sheet. */
export function Reservas({ reservas }: { reservas: Reserva[] }) {
  return reservas.map((r) => (
    <div key={r.pago} className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg bg-cyan-50 p-3 text-cyan-950">
      <p className="flex min-w-52 grow items-center gap-3 text-sm font-semibold">
        <Bookmark aria-hidden className="h-5 w-5 shrink-0 text-cyan-700" />
        <span>
          Reservó con {enPesos(r.pesos)}
          <span className="block font-normal">{r.manual ? `Pago anotado a mano el ${r.cuando}` : `Pago confirmado en Whop el ${r.cuando}`}</span>
        </span>
      </p>
      <TicketDeReserva {...r} />
    </div>
  ));
}

/** Which ticket the reservation is for: Whop does not say it, so the closer chooses. It saves by itself. */
export function TicketDeReserva({ pago, ticket }: { pago: string; ticket: Ticket | null }) {
  const [actual, adelantar] = useOptimistic<string>(ticket ?? "");
  const [guardando, guardar] = useTransition();
  const [falla, setFalla] = useState(false);

  return (
    <label className="block min-w-52 text-sm">
      <span role="status" className={falla ? "font-medium text-red-700" : ""}>
        {guardando ? "Guardando…" : falla ? "No se guardó. Probá de nuevo." : "Para qué ticket es"}
      </span>
      <select
        aria-label="Para qué ticket es"
        value={actual}
        onChange={(e) => {
          const elegido = e.target.value;
          setFalla(false);
          guardar(async () => {
            adelantar(elegido);
            setFalla(!(await elegirTicketDeReserva(pago, elegido).catch(() => false)));
          });
        }}
        className={`${CAMPO} ${ALTO} mt-1`}
      >
        <option value="">Sin definir</option>
        {Object.entries(TICKETS).map(([id, { nombre, precio }]) => (
          <option key={id} value={id}>
            {nombre} · USD {precio}
          </option>
        ))}
      </select>
    </label>
  );
}

/** What was loaded by hand for this lead, with its receipt, and the way to load another payment. */
export function PagosAMano({ lead }: { lead: Lead }) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-700">
      {lead.manuales.map((m) => (
        <p key={m.pago}>
          Pago anotado a mano: {m.que} · {m.cuando}
          {m.comprobante && (
            <>
              {" · "}
              <a href={`/equipo/ingresos/comprobante/${m.pago}`} target="_blank" rel="noreferrer" className="font-medium text-blue-700 underline underline-offset-2">
                Ver comprobante
              </a>
            </>
          )}
        </p>
      ))}
      {lead.accesoHasta && (
        <p>
          {lead.accesoHasta.cortada ? "Acceso de 3 meses: ya cortado en Tiendup" : `Acceso de 3 meses hasta el ${lead.accesoHasta.dia}`}
        </p>
      )}
      <Link href={`/equipo/ingresos?email=${encodeURIComponent(lead.email)}&nombre=${encodeURIComponent(lead.nombre)}&telefono=${encodeURIComponent(lead.telefono)}&lead=${lead.id}`} className="inline-flex min-h-11 items-center gap-1.5 font-medium text-blue-700 sm:min-h-8">
        <Banknote aria-hidden className="h-4 w-4" /> Cargar un pago
      </Link>
    </div>
  );
}
