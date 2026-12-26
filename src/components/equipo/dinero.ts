// The money of each sale: its agreed price, what came in and what is missing. Pure functions, in USD.

import type { CompraGuardada } from "@/lib/panel";
import { TICKETS, esTicket, leerReserva, type Ticket } from "./contenido";
import type { Lead } from "./lead";

type DeLead = Pick<Lead, "estado" | "venta" | "precio" | "ticket" | "reservas" | "pagado" | "pagoTicket">;

const sumar = <T>(lista: T[], de: (cosa: T) => number) => Math.round(lista.reduce((suma, cosa) => suma + de(cosa), 0) * 100) / 100;
const resta = (precio: number | null, cobrado: number) => (precio === null ? null : Math.max(0, Math.round((precio - cobrado) * 100) / 100));
const mayor = (tickets: Ticket[]) => tickets.reduce<Ticket | null>((a, b) => (a && TICKETS[a].precio >= TICKETS[b].precio ? a : b), null);

/** What she bought, or what she reserved a place for. */
export const ticketPrevisto = (l: DeLead): Ticket | null => l.ticket ?? l.reservas.find((r) => r.ticket)?.ticket ?? null;

/**
 * A «compró» with something to go by. Without an amount, a price or a ticket payment (her only one was voided, say)
 * there is no sale to add up until someone completes it.
 */
export const anotada = (l: DeLead) => l.estado === "compro" && (l.venta !== null || l.precio !== null || l.pagoTicket);

/**
 * The agreed price. Without one: for who has not bought nor paid, what was noted as agreed before there was a price;
 * otherwise the list price of her ticket. Null if none is known.
 */
export function precioDe(l: DeLead): number | null {
  if (l.precio !== null) return l.precio;
  if (l.estado === "compro") {
    if (!anotada(l)) return null;
  } else if (l.pagado === null && l.venta) return l.venta;
  const ticket = ticketPrevisto(l);
  return ticket ? TICKETS[ticket].precio : null;
}

/** What came in. A sale closed by hand has no payments: what was noted as sold counts. */
export const cobradoDe = (l: DeLead) => l.pagado ?? (l.estado === "compro" ? (l.venta ?? 0) : 0);

export const faltaDe = (l: DeLead) => resta(precioDe(l), cobradoDe(l));

/** Someone who still has to pay. «lead» is null for payments that match no application. */
export type Deuda = { clave: string; lead: Lead | null; nombre: string; ticket: Ticket | null; precio: number | null; cobrado: number; falta: number | null };

/** The payments that match no lead, one entry per email. */
function porPersona(sueltas: CompraGuardada[]) {
  const porMail = new Map<string, CompraGuardada[]>();
  for (const compra of sueltas) {
    const email = compra.email.toLowerCase();
    porMail.set(email, [...(porMail.get(email) ?? []), compra]);
  }
  return [...porMail].map(([email, pagos]) => {
    const reservas = pagos.flatMap((c) => {
      const reserva = leerReserva(c.nivel);
      return reserva ? [{ ...reserva, monto: Number(c.monto ?? 0) }] : [];
    });
    const comprado = mayor(pagos.map((c) => c.nivel).filter(esTicket));
    const ticket = comprado ?? reservas.find((r) => r.ticket)?.ticket ?? null;
    return {
      email,
      reservas,
      compro: comprado !== null,
      ticket,
      precio: ticket ? TICKETS[ticket].precio : null,
      cobrado: sumar(pagos, (c) => Number(c.monto ?? 0)),
    };
  });
}

/** Facturación, cash collect, open reservations and who still owes, for these leads and loose payments. */
export function cuentas(leads: Lead[], sueltas: CompraGuardada[]) {
  const vendidos = leads.filter(anotada);
  const abiertos = leads.filter((l) => l.estado !== "compro" && l.reservas.length > 0);
  const personas = porPersona(sueltas);
  const compraron = personas.filter((p) => p.compro);
  const reservaron = personas.filter((p) => !p.compro && p.reservas.length > 0);
  const reservas = [...abiertos.flatMap((l) => l.reservas), ...reservaron.flatMap((p) => p.reservas)];

  const deLeads: Deuda[] = [...abiertos, ...vendidos.filter((l) => (faltaDe(l) ?? 0) > 0)].map((l) => ({
    clave: l.id,
    lead: l,
    nombre: l.nombre,
    ticket: ticketPrevisto(l),
    precio: precioDe(l),
    cobrado: cobradoDe(l),
    falta: faltaDe(l),
  }));
  const deSueltas: Deuda[] = [...reservaron, ...compraron.filter((p) => (resta(p.precio, p.cobrado) ?? 0) > 0)].map((p) => ({
    clave: p.email,
    lead: null,
    nombre: p.email,
    ticket: p.ticket,
    precio: p.precio,
    cobrado: p.cobrado,
    falta: resta(p.precio, p.cobrado),
  }));

  return {
    // A sale with no ticket nor price noted is worth what came in.
    facturacion: sumar(vendidos, (l) => precioDe(l) ?? cobradoDe(l)) + sumar(compraron, (p) => p.precio ?? 0),
    ventas: vendidos.length + compraron.length,
    cobrado: sumar(leads, cobradoDe) + sumar(sueltas, (c) => Number(c.monto ?? 0)),
    reservas: {
      monto: sumar(abiertos, (l) => l.senado) + sumar(reservaron, (p) => sumar(p.reservas, (r) => r.monto)),
      pesos: sumar(reservas, (r) => r.pesos),
      personas: abiertos.length + reservaron.length,
    },
    // The biggest debt first; without a ticket yet there is no amount, so they go last.
    deben: [...deLeads, ...deSueltas].sort((a, b) => (b.falta ?? -1) - (a.falta ?? -1)),
  };
}
