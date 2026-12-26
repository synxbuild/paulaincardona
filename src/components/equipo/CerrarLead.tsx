"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { BadgeCheck, CircleSlash, X } from "lucide-react";
import { guardarSeguimiento, unirPago } from "@/app/equipo/acciones";
import type { CompraGuardada, ResultadoFicha } from "@/lib/panel";
import { CampoMonto } from "./CampoMonto";
import { MOTIVOS, TICKETS, enPesos, leerReserva, type Motivo, type Ticket } from "./contenido";
import { precioDe } from "./dinero";
import { aNumero, montoEnCampo } from "./ingreso";
import type { Lead } from "./lead";
import { ALTO, BOTON, BOTON_CLARO, CAMPO } from "./piezas";

export type Cierre = "vendido" | "no-avanza";

const NUMERO = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });
const DIA = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", timeZone: "America/Argentina/Buenos_Aires" });

/** How it ended, in one line: «Escuela MAG ANUAL · USD 777», or why not. Empty while it is open or nobody noted it. */
export function cierreDe({ estado, ticket, venta, motivo }: Lead): string {
  if (estado === "compro") return [ticket && TICKETS[ticket].nombre, venta !== null && `USD ${NUMERO.format(venta)}`].filter(Boolean).join(" · ");
  return estado === "descartada" && motivo ? MOTIVOS[motivo] : "";
}

/** How it ended, at the top of the sheet: what was sold and whether Whop saw the payment, or why not. */
export function Resultado({ lead, onCorregir }: { lead: Lead; onCorregir: (como: Cierre) => void }) {
  if (lead.estado !== "compro" && lead.estado !== "descartada") return null;
  const vendido = lead.estado === "compro";
  const titulo = [vendido ? "Vendido" : "No avanza", cierreDe(lead)].filter(Boolean).join(" · ");
  const detalle = !vendido
    ? ""
    : lead.pasos.compro
      ? `Pago confirmado en Whop el ${lead.pasos.compro}`
      : lead.venta === null
        ? "Falta anotar qué compró"
        : lead.manuales.some((m) => !m.reserva)
          ? `Pago anotado a mano el ${lead.manuales.find((m) => !m.reserva)?.cuando}`
          : lead.reservas.length > 0
            ? `La reserva está confirmada ${lead.reservas.every((r) => r.manual) ? "a mano" : "en Whop"}. La venta se anotó a mano`
            : "Anotado a mano: en Whop no hay un pago con su mail";
  const Icono = vendido ? BadgeCheck : CircleSlash;
  return (
    <div className={`mt-4 flex items-center gap-3 rounded-lg py-2 pl-3 pr-2 ${vendido ? "bg-emerald-50 text-emerald-950" : "bg-slate-100 text-slate-800"}`}>
      <Icono aria-hidden className={`h-5 w-5 shrink-0 ${vendido ? "text-emerald-700" : "text-slate-500"}`} />
      <p className="min-w-0 grow text-sm font-semibold">
        {titulo}
        {detalle && <span className="block font-normal">{detalle}</span>}
      </p>
      <button type="button" onClick={() => onCorregir(vendido ? "vendido" : "no-avanza")} className={`${BOTON} shrink-0 hover:bg-black/5`}>
        {vendido && lead.venta === null ? "Completar" : "Corregir"}
      </button>
    </div>
  );
}

/** The end of the conversation: sold, with its ticket and amount, or lost, with the reason. */
export function CerrarLead({ lead, sueltas, como, onSalir }: { lead: Lead; sueltas: CompraGuardada[]; como: Cierre | null; onSalir: () => void }) {
  const ventana = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (como) ventana.current?.showModal();
    else ventana.current?.close();
  }, [como]);

  return (
    <dialog
      ref={ventana}
      aria-labelledby="cerrar-lead"
      onClose={onSalir}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100vw-2rem))] overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white p-5 text-slate-900 backdrop:bg-slate-900/50"
    >
      {como && <Formulario lead={lead} sueltas={sueltas} inicial={como} onSalir={onSalir} />}
    </dialog>
  );
}

function Formulario({ lead, sueltas, inicial, onSalir }: { lead: Lead; sueltas: CompraGuardada[]; inicial: Cierre; onSalir: () => void }) {
  const [como, setComo] = useState<Cierre>(inicial);
  // What was reserved comes already chosen.
  const reservado = lead.reservas.find((r) => r.ticket)?.ticket ?? null;
  const [ticket, setTicket] = useState<Ticket | "">(lead.ticket ?? reservado ?? "");
  // The agreed price, as the sheet shows it.
  const [monto, setMonto] = useState(montoEnCampo(precioDe(lead) ?? (ticket ? TICKETS[ticket].precio : null)));
  // What she paid, asked only while no ticket payment says it. It follows the price until it is typed.
  const [pagoEscrito, setPago] = useState(lead.estado === "compro" && lead.venta !== null ? montoEnCampo(lead.venta) : null);
  const pago = pagoEscrito ?? monto;
  const [sinPrecio, setSinPrecio] = useState(false);
  const [motivo, setMotivo] = useState<Motivo | "">(lead.motivo ?? "");
  const [guardando, guardar] = useTransition();
  const [falla, setFalla] = useState("");
  const nombre = lead.nombre.trim().split(/\s+/)[0];
  const listo = como === "vendido" ? ticket !== "" && monto.trim() !== "" && (lead.pagoTicket || pago.trim() !== "") : motivo !== "";

  function enviar(accion: () => Promise<boolean | ResultadoFicha>, siFalla: string) {
    setFalla("");
    guardar(async () => {
      const resultado = await accion().catch(() => false);
      if (resultado === true || resultado === "bien") onSalir();
      else if (resultado === "sin-precio") setSinPrecio(true);
      else setFalla(siFalla);
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!listo || guardando || sinPrecio) return;
        // With a ticket already paid, what was sold stays as her payments say: a price never counts as money in.
        const venta = !lead.pagoTicket ? pago : lead.venta !== null ? montoEnCampo(lead.venta) : monto;
        // The list price is not stored, so an upgrade paid later moves the price with the ticket.
        const precio = ticket && aNumero(monto) === TICKETS[ticket].precio ? "" : monto;
        if (como === "vendido") enviar(() => guardarSeguimiento(lead.id, { estado: "compro", ticket, venta, precio }), "No se guardó. Revisá el monto y probá de nuevo.");
        else enviar(() => guardarSeguimiento(lead.id, { estado: "descartada", motivo }), "No se guardó. Probá de nuevo.");
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id="cerrar-lead" className="text-xl font-semibold tracking-tight [overflow-wrap:anywhere]">
          ¿Cómo terminó con {nombre}?
        </h2>
        <button type="button" onClick={onSalir} className="-mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100">
          <X aria-hidden className="h-5 w-5" />
          <span className="sr-only">Salir sin guardar</span>
        </button>
      </div>

      <div role="group" aria-label="Resultado" className="mt-4 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
        {(
          [
            ["vendido", "Vendido"],
            ["no-avanza", "No avanza"],
          ] as const
        ).map(([id, texto]) => (
          <button
            key={id}
            type="button"
            aria-pressed={como === id}
            onClick={() => setComo(id)}
            className="min-h-11 rounded-md text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 aria-pressed:bg-white aria-pressed:text-slate-900 aria-pressed:shadow-sm"
          >
            {texto}
          </button>
        ))}
      </div>

      {como === "vendido" ? (
        <>
          <fieldset className="mt-5">
            <legend className="text-sm text-slate-600">Qué compró</legend>
            <div className="mt-2 space-y-2">
              {(Object.entries(TICKETS) as [Ticket, (typeof TICKETS)[Ticket]][]).map(([id, { nombre: titulo, detalle, precio }]) => (
                <Opcion
                  key={id}
                  grupo="ticket"
                  elegida={ticket === id}
                  onElegir={() => {
                    setTicket(id);
                    setMonto(montoEnCampo(precio));
                  }}
                >
                  <span className="min-w-0 grow">
                    <span className="block font-medium">{titulo}</span>
                    <span className="block text-slate-600">{detalle}</span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">USD {NUMERO.format(precio)}</span>
                </Opcion>
              ))}
            </div>
          </fieldset>
          <label className="mt-4 block">
            <span className="text-sm text-slate-600">Precio de la venta, en USD</span>
            <CampoMonto valor={monto} onCambio={setMonto} placeholder="Por ejemplo: 777" className={`${CAMPO} ${ALTO} mt-1`} />
          </label>
          {!lead.pagoTicket && (
            <label className="mt-4 block">
              <span className="text-sm text-slate-600">Cuánto pagó, en USD</span>
              <CampoMonto valor={pago} onCambio={setPago} placeholder="Por ejemplo: 259" className={`${CAMPO} ${ALTO} mt-1`} />
            </label>
          )}
          {lead.pagado !== null && (
            <p className="mt-2 text-sm text-slate-600">Cobrado hasta ahora: USD {NUMERO.format(lead.pagado)}. Lo que pague por fuera de Whop se carga en Ingresos.</p>
          )}
          {!lead.pasos.compro && sueltas.length > 0 && (
            <details className="mt-4 rounded-lg bg-slate-50 text-sm">
              <summary className="flex min-h-11 cursor-pointer items-center px-3 font-medium text-slate-800">¿Pagó con otro mail?</summary>
              <div className="space-y-2 px-3 pb-3">
                <p className="text-slate-600">Estos pagos no coinciden con ningún lead. Elegí el suyo y queda confirmado en su ficha.</p>
                {sueltas.map((c) => {
                  const reserva = leerReserva(c.nivel);
                  return (
                    <button
                      key={c.pago}
                      type="button"
                      disabled={guardando}
                      onClick={() => enviar(() => unirPago(lead.id, c.pago), "No se pudo unir ese pago. Puede que alguien ya lo haya usado: probá de nuevo.")}
                      className={`${BOTON_CLARO} w-full gap-3`}
                    >
                      <span className="min-w-0 grow truncate text-left">{c.email}</span>
                      <span className="shrink-0 tabular-nums">
                        {reserva ? `Reserva ${enPesos(reserva.pesos)}` : c.monto === null ? `Nivel ${c.nivel}` : `USD ${NUMERO.format(Number(c.monto))}`} · {DIA.format(new Date(c.fecha))}
                      </span>
                    </button>
                  );
                })}
              </div>
            </details>
          )}
        </>
      ) : (
        <fieldset className="mt-5">
          <legend className="text-sm text-slate-600">Por qué</legend>
          <div className="mt-2 space-y-2">
            {(Object.entries(MOTIVOS) as [Motivo, string][]).map(([id, texto]) => (
              <Opcion key={id} grupo="motivo" elegida={motivo === id} onElegir={() => setMotivo(id)}>
                {texto}
              </Opcion>
            ))}
          </div>
        </fieldset>
      )}

      {falla && (
        <p role="alert" className="mt-4 text-sm font-medium text-red-700">
          {falla}
        </p>
      )}
      {sinPrecio ? (
        <>
          <p role="alert" className="mt-4 text-sm font-medium text-red-700">
            Se guardó la venta, pero no el precio: falta correr supabase/aplicaciones.sql en Supabase. Avisale a quien administra el panel.
          </p>
          <button type="button" onClick={onSalir} className={`${BOTON_CLARO} mt-3 w-full`}>
            Entendido
          </button>
        </>
      ) : (
        <button type="submit" disabled={!listo || guardando} className={`${BOTON} mt-5 w-full bg-blue-600 text-white hover:bg-blue-700`}>
          {guardando ? "Guardando…" : como === "vendido" ? "Guardar la venta" : "Cerrar el lead"}
        </button>
      )}
    </form>
  );
}

export function Opcion({ grupo, elegida, onElegir, children }: { grupo: string; elegida: boolean; onElegir: () => void; children: React.ReactNode }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-slate-300 px-3 py-2 text-sm transition-colors hover:bg-slate-50 has-checked:border-blue-600 has-checked:bg-blue-50 has-focus-visible:ring-2 has-focus-visible:ring-blue-600/40">
      <input type="radio" name={grupo} checked={elegida} onChange={onElegir} className="h-4 w-4 shrink-0 accent-blue-600" />
      {children}
    </label>
  );
}
