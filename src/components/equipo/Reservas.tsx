"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Bookmark } from "lucide-react";
import { elegirTicketDeReserva } from "@/app/equipo/acciones";
import { TICKETS, enPesos, type Ticket } from "./contenido";
import type { Reserva } from "./lead";
import { ALTO, CAMPO } from "./piezas";

/** What the lead paid in Whop to keep her place, at the top of the sheet. */
export function Reservas({ reservas }: { reservas: Reserva[] }) {
  return reservas.map((r) => (
    <div key={r.pago} className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg bg-cyan-50 p-3 text-cyan-950">
      <p className="flex min-w-52 grow items-center gap-3 text-sm font-semibold">
        <Bookmark aria-hidden className="h-5 w-5 shrink-0 text-cyan-700" />
        <span>
          Reservó con {enPesos(r.pesos)}
          <span className="block font-normal">Pago confirmado en Whop el {r.cuando}</span>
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
