import "server-only";

import { TICKETS, esTicket, leerReserva, type Ticket } from "@/components/equipo/contenido";
import { tieneHipnosis, type AlumnaPanel, type EstadoHipnosis, type FilaHipnosis, type TicketConHipnosis } from "@/components/equipo/hipnosis";
import { PRIORITARIA } from "@/components/hipnosis/preguntas";
import { armarLead, type Lead } from "@/components/equipo/lead";
import { TOPE_FILAS, buscarFila, leerFilas, type Lectura } from "./hipnosis";
import { crearTokenHipnosis } from "./hipnosis-token";
import { marcaDe } from "./hipnosis-sesion";
import { TOPE, hoy, leer, leerComprasSinTope, leerFichas, leerFichasDe, type CompraGuardada, type FichaGuardada } from "./panel";

/**
 * Who gets a hypnosis: everyone whose plan, bought or reserved, is the USD 777 one or the VIP, with the same data
 * the panel uses; plus who the team added by hand. A new sale shows up by itself. One entry per mail.
 */

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const POR_MAIL = "email:";

export const normalizarMail = (email: string) => email.trim().toLowerCase();
export const esMail = (email: string) => email.length <= 200 && EMAIL.test(email);
/** The key of a student: the id of her lead if she has one, otherwise her mail. It travels in her link. */
export const claveDe = (email: string, leadId?: string | null) => leadId || `${POR_MAIL}${normalizarMail(email)}`;

export function claveAlumnaValida(clave: unknown): clave is string {
  if (typeof clave !== "string") return false;
  return UUID.test(clave) || (clave.startsWith(POR_MAIL) && esMail(clave.slice(POR_MAIL.length)));
}

const mayor = (tickets: (Ticket | null | undefined)[]): Ticket | null =>
  tickets.reduce<Ticket | null>((a, b) => (b && (!a || TICKETS[b].precio > TICKETS[a].precio) ? b : a), null);

type Fila = Omit<FilaHipnosis, "guion">;
type Candidata = { email: string; nombre: string; ticket: TicketConHipnosis | null; lead: Lead | null; fila: Fila | null };

/**
 * The 777+ students found in leads and payments, by mail. Same rule as the panel (ticketPrevisto): what she bought
 * wins over what she reserved, so a 777 reservation that ended in a 247 purchase does not count.
 */
function porVentas(leads: Lead[], compras: CompraGuardada[]): Map<string, Candidata> {
  type Persona = { nombre: string; lead: Lead | null; comprados: (Ticket | null)[]; reservado: Ticket | null };
  const personas = new Map<string, Persona>();
  const porId = new Set(leads.map((l) => l.id));
  // Newest first: her sale application goes before the gift, which does not ask the investment.
  const porMail = new Map<string, Lead>();
  for (const l of leads) {
    const mail = normalizarMail(l.email);
    const otra = porMail.get(mail);
    if (!otra || (!otra.inversion && l.inversion)) porMail.set(mail, l);
  }
  const de = (email: string, nombre: string, lead: Lead | null) => {
    const antes = personas.get(email) ?? { nombre, lead, comprados: [], reservado: null };
    personas.set(email, antes);
    return antes;
  };

  for (const [email, l] of porMail) de(email, l.nombre, l);
  const compradoEn = new Map<string, Ticket[]>();
  for (const compra of compras) {
    const comprado = esTicket(compra.nivel) ? compra.nivel : null;
    if (compra.aplicacion && porId.has(compra.aplicacion)) {
      if (comprado) compradoEn.set(compra.aplicacion, [...(compradoEn.get(compra.aplicacion) ?? []), comprado]);
      continue;
    }
    const email = normalizarMail(compra.email);
    const persona = de(email, compra.nombre ?? email, null);
    persona.comprados.push(comprado);
    persona.reservado ??= leerReserva(compra.nivel)?.ticket ?? null;
  }
  for (const l of leads) {
    const persona = de(normalizarMail(l.email), l.nombre, l);
    persona.comprados.push(l.ticket ?? mayor(compradoEn.get(l.id) ?? []));
    persona.reservado ??= l.reservas.find((r) => r.ticket)?.ticket ?? null;
  }

  const alumnas = new Map<string, Candidata>();
  for (const [email, p] of personas) {
    const ticket = mayor(p.comprados) ?? p.reservado;
    if (tieneHipnosis(ticket)) alumnas.set(email, { email, nombre: p.nombre, ticket, lead: p.lead, fila: null });
  }
  return alumnas;
}

/** What the list shows of her row: no answers and no script. */
function estadoDe({ respuestas, audio_ruta, ...fila }: Fila): EstadoHipnosis {
  const { respondida_en, revisar, revisada_en, aprobado_en, audio_en, enviada_en, enviada_por, escuchada_en, descargada_en, bloqueada } = fila;
  return {
    respondida_en, revisar, revisada_en, aprobado_en, audio_en, enviada_en, enviada_por, escuchada_en, descargada_en, bloqueada,
    hayAudio: Boolean(audio_ruta),
    prioridad: Boolean(respuestas?.salud.includes(PRIORITARIA)),
    nombreElegido: respuestas?.nombre ?? "",
  };
}

/** Her personal link. On the live site it uses the public address, also when the panel runs on its own subdomain. */
export function linkDe(sitio: string, clave: string): string | null {
  const token = crearTokenHipnosis(clave);
  return token && `${sitio}/h/${token}`;
}

export type Alumnas = { alumnas: AlumnaPanel[]; leads: Lead[]; sinTabla: boolean; incompleta: boolean };

/** Null when the panel data cannot be read. Without the hipnosis table the list still comes, with «sinTabla». */
export async function leerAlumnas(sitio: string): Promise<Alumnas | null> {
  const [fichas, compras, filas] = await Promise.all([leerFichas(), leerComprasSinTope(), leerFilas()]);
  if (!fichas || !compras) return null;
  if (!filas.ok && filas.motivo === "fallo") return null;

  let todas: FichaGuardada[] = fichas;
  if (fichas.length >= TOPE) {
    // Older leads fall out of the first read: bring the ones with a sale or a reservation too.
    const vendidas = await leerFichasDe("estado=in.(compro,pago)");
    if (!vendidas) return null;
    todas = [...fichas, ...vendidas.filter((v) => !fichas.some((f) => f.id === v.id))];
  }
  const dia = hoy();
  const leads = todas.map((f) => armarLead(f, dia, compras));
  const alumnas = porVentas(leads, compras);
  const conVenta = new Set(alumnas.keys());

  for (const fila of filas.ok ? filas.datos : []) {
    const email = normalizarMail(fila.email);
    const suya =
      alumnas.get(email) ?? [...alumnas.values()].find((a) => a.lead && (a.lead.id === fila.lead_id || a.lead.id === fila.clave));
    if (suya) suya.fila = fila;
    else {
      const lead = leads.find((l) => l.id === fila.lead_id || normalizarMail(l.email) === email) ?? null;
      alumnas.set(email, { email, nombre: fila.nombre, ticket: tieneHipnosis(fila.ticket) ? fila.ticket : null, lead, fila });
    }
  }

  const lista = [...alumnas.values()].map((a): AlumnaPanel => {
    // What was already saved wins: her link and her answers stay under the same key.
    const clave = a.fila?.clave ?? claveDe(a.email, a.lead?.id);
    const nombre = a.nombre || a.fila?.nombre || a.email;
    return {
      clave,
      leadId: a.lead?.id ?? a.fila?.lead_id ?? null,
      nombre,
      email: a.email,
      ticket: a.ticket ?? (tieneHipnosis(a.fila?.ticket) ? a.fila.ticket : null),
      closer: a.lead?.asignada ?? null,
      telefono: a.lead?.telefono ?? "",
      agregadaAMano: a.fila?.agregada_a_mano ?? false,
      sinVenta: !conVenta.has(a.email) && !a.fila?.agregada_a_mano,
      link: linkDe(sitio, clave),
      id: marcaDe(clave),
      fila: a.fila && estadoDe(a.fila),
    };
  });
  lista.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  return { alumnas: lista, leads, sinTabla: !filas.ok, incompleta: fichas.length >= TOPE || (filas.ok && filas.datos.length >= TOPE_FILAS) };
}

/**
 * The one row of a student, whichever of her keys arrives (lead id or «email:<mail>»): by the key, by the lead, and
 * always by her mail after that. Every read and every write goes through here. «email» is "" if nobody is behind it.
 */
export async function resolverFila(clave: string): Promise<Lectura<{ fila: FilaHipnosis | null; email: string }>> {
  if (!claveAlumnaValida(clave)) return { ok: true, datos: { fila: null, email: "" } };
  const porMail = clave.startsWith(POR_MAIL);
  let fila = await buscarFila("clave", clave);
  if (fila.ok && !fila.datos && !porMail) fila = await buscarFila("lead_id", clave);
  if (!fila.ok) return fila;
  if (fila.datos) return { ok: true, datos: { fila: fila.datos, email: fila.datos.email } };

  let email = porMail ? normalizarMail(clave.slice(POR_MAIL.length)) : "";
  if (!porMail) {
    const leads = await leer<{ email: string }>(`aplicaciones?select=email&id=eq.${clave}&limit=1`);
    if (!leads) return { ok: false, motivo: "fallo" };
    email = leads[0] ? normalizarMail(leads[0].email) : "";
  }
  if (!email) return { ok: true, datos: { fila: null, email } };
  const suya = await buscarFila("email", email);
  return suya.ok ? { ok: true, datos: { fila: suya.datos, email } } : suya;
}

/** What the server knows of one student: her row and her leads. */
export type Alumna = { clave: string; email: string; fila: FilaHipnosis | null; fichas: FichaGuardada[]; lead: FichaGuardada | null };

/** The student behind a key, without reading the whole list. «datos» null: nobody is behind that key. */
export async function buscarAlumna(clave: string): Promise<Lectura<Alumna | null>> {
  const resuelta = await resolverFila(clave);
  if (!resuelta.ok) return resuelta;
  const { fila, email } = resuelta.datos;
  if (!email) return { ok: true, datos: null };
  const fichas = await leerFichasDe(`email=eq.${encodeURIComponent(email)}`);
  if (!fichas) return { ok: false, motivo: "fallo" };
  const lead = fichas.find((f) => f.id === fila?.lead_id) ?? fichas.find((f) => f.id === clave) ?? fichas.find((f) => f.inversion) ?? fichas[0] ?? null;
  return { ok: true, datos: { clave: fila?.clave ?? clave, email, fila, fichas, lead } };
}
