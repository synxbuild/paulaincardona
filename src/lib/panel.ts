import "server-only";

import { TICKETS, esCloser, esTicket, leerReserva, nivelDeReserva, type Closer, type Estado, type Motivo, type Ticket } from "@/components/equipo/contenido";
import { queCambia, queDice } from "@/components/equipo/ingreso";
import type { Calificacion } from "@/components/aplicar/preguntas";

/**
 * The team panel (/equipo) in Supabase: leads, their history, sales and the form funnel. Tables:
 * supabase/aplicaciones.sql. Only the server gets here, with the secret key; the browser never talks
 * to Supabase. Nothing here throws, and the logs carry no personal data.
 *
 * Env vars (Vercel): SUPABASE_URL and SUPABASE_SECRET_KEY (sb_secret_…).
 */

export type Utm = Partial<Record<"source" | "medium" | "campaign" | "content" | "term", string>>;

/** Where the person came from, as far as her browser knows. */
export type Origen = {
  /** The link that brought her the first time, and the last one before applying (up to 90 days). */
  primera?: Utm;
  ultima?: Utm;
  /** She came from a Meta ad or post (the link carried fbclid). */
  meta?: boolean;
  /** Site she was on right before opening the form. */
  referente?: string;
  dispositivo?: string;
  ciudad?: string;
  /** The tagged link she opened the form with: see lib/enlace.ts. */
  link?: string;
};

export type Ficha = Calificacion & {
  /** Made by the form: saving the same application twice leaves only one. */
  id: string;
  fecha: string;
  codigo: string;
  nombre: string;
  email: string;
  telefono: string;
  pais?: string | null;
  trato: string;
  inversion: string;
  compradora: boolean;
  respuestas: { id?: string; pregunta: string; respuesta: string }[];
  roadmap_url?: string | null;
  asignada: Closer | null;
  origen?: Origen | null;
};

/** What the person does on the web. */
export type TipoWeb = "whatsapp" | "calendario" | "agendo" | "roadmap" | "capitulo" | "termino" | "firma" | "pdf" | "aplicar" | "practica" | "reserva" | "compro";
/** What the team does in the panel. */
export type TipoEquipo = "chat" | "escribio" | "nota" | "estado" | "asignada" | "proximo" | "venta";

/**
 * What the server notes about the roadmap mail: «mail» is the first send, «reenvio» each resend. The detail is
 * «ok» or «error: <reason>», then «|» and the time, so a resend never collides with the one before (see anotarEnvio).
 */
export type TipoEnvio = "mail" | "reenvio";

export type Movimiento = { tipo: TipoWeb | TipoEquipo | TipoEnvio; detalle: string; fecha: string; /** Null: the person herself, on the web. */ quien: "equipo" | null };

export type Seguimiento = {
  estado: Estado;
  asignada: Closer | null;
  proximo: string | null;
  motivo: Motivo | null;
  venta: number | null;
  /** Agreed sale price in USD. Null: the list price of her ticket. Missing until the column is added. */
  precio?: number | null;
};

export type FichaGuardada = Ficha & Seguimiento & { movimientos: Movimiento[] };
/**
 * «nivel»: the ticket, or a reservation as nivelDeReserva writes it. «monto»: in dollars. The rest only exists in
 * what was loaded by hand («pago» starts with «manual-») and only after the migration: «comprobante» says whether
 * there is a receipt, never where it is.
 */
export type CompraGuardada = {
  pago: string;
  fecha: string;
  email: string;
  nivel: string;
  monto: number | null;
  aplicacion: string | null;
  pesos?: number | null;
  comprobante?: boolean;
  cargada_por?: Closer | null;
  /** Of what was loaded by hand: her name, how she paid, and when the mail and the access went out. */
  nombre?: string | null;
  telefono?: string | null;
  medio?: string | null;
  mail_en?: string | null;
  acceso_en?: string | null;
  /** When her 3-month access was cut in Tiendup (tickets of USD 247). */
  cortada?: string | null;
};
/** Every payment, voided ones included, for the list in /equipo/ingresos. «anulada»: when it was voided. */
export type IngresoGuardado = CompraGuardada & { anulada: string | null };

/** How many leads the panel shows: Supabase never returns more than 1.000 rows at once. */
export const TOPE = 1000;

const ESPERA_MS = 6000;
/** «*» keeps working before the migration, when «precio» is not there yet. */
const COLUMNAS = "*,movimientos(tipo,detalle,fecha,quien)";

/** Postgres code of a row that was already saved: not a failure. */
const YA_ESTABA = "23505";
const REINTENTO_MS = 3000;

/** No answer when the panel is not configured or Supabase fails; «codigo» is the Postgres one, when there is one. */
export async function pedir(ruta: string, opciones: RequestInit = {}): Promise<{ respuesta: Response | null; codigo?: string }> {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const clave = process.env.SUPABASE_SECRET_KEY;
  if (!url || !clave) {
    console.error("PANEL_SIN_CONFIGURAR: faltan SUPABASE_URL o SUPABASE_SECRET_KEY");
    return { respuesta: null };
  }
  const que = `${opciones.method ?? "GET"} ${ruta.split("?")[0]}`;
  try {
    const respuesta = await fetch(`${url}/rest/v1/${ruta}`, {
      ...opciones,
      headers: { apikey: clave, "Content-Type": "application/json", ...opciones.headers },
      cache: "no-store",
      signal: AbortSignal.timeout(ESPERA_MS),
    });
    if (respuesta.ok) return { respuesta };
    const error = (await respuesta.json().catch(() => null)) as { code?: string } | null;
    if (error?.code !== YA_ESTABA) console.error(`PANEL_FALLO ${que} ${respuesta.status} ${error?.code ?? ""}`);
    return { respuesta: null, codigo: error?.code };
  } catch (error) {
    console.error(`PANEL_ERROR ${que} ${error instanceof Error ? error.name : "desconocido"}`);
    return { respuesta: null };
  }
}

export async function leer<T>(ruta: string): Promise<T[] | null> {
  const { respuesta } = await pedir(ruta);
  const filas: unknown = await respuesta?.json().catch(() => null);
  return Array.isArray(filas) ? (filas as T[]) : null;
}

// ---------- Leads ----------

/** Saves an application, with one retry. True if it was saved. */
export async function guardarFicha(ficha: Ficha): Promise<boolean> {
  const guardar = () =>
    pedir("aplicaciones?on_conflict=id", {
      method: "POST",
      headers: { Prefer: "return=minimal,resolution=ignore-duplicates" },
      body: JSON.stringify(ficha),
    });
  return Boolean((await guardar()).respuesta ?? (await guardar()).respuesta);
}

/** The newest first, each with its history. Null when they could not be read. */
export function leerFichas(): Promise<FichaGuardada[] | null> {
  return leer<FichaGuardada>(`aplicaciones?select=${COLUMNAS}&order=fecha.desc&movimientos.order=fecha.desc&limit=${TOPE}`);
}

/** Some leads only, each with its history. «filtro» is a PostgREST filter: «id=eq.…», «email=eq.…», «estado=eq.compro». */
export function leerFichasDe(filtro: string): Promise<FichaGuardada[] | null> {
  return leer<FichaGuardada>(`aplicaciones?select=${COLUMNAS}&${filtro}&order=fecha.desc&movimientos.order=fecha.desc&limit=${TOPE}`);
}

/** The personal roadmap link of a lead. Null when there is none or it could not be read. */
export async function leerLinkRoadmap(id: string): Promise<string | null> {
  const filas = await leer<{ roadmap_url: string | null }>(`aplicaciones?select=roadmap_url&id=eq.${encodeURIComponent(id)}&limit=1`);
  return filas?.[0]?.roadmap_url ?? null;
}

/**
 * Saves what changed in the follow-up. «si» narrows it to the leads that are in one of those statuses.
 * True only if that lead exists and was updated.
 */
export async function actualizarFicha(id: string, cambios: Partial<Seguimiento>, si?: Estado[]): Promise<boolean> {
  return (await parchearFicha(id, cambios, si)) === "bien";
}

/** «sin-migrar»: the table has no «precio» column yet. «sin-precio»: saved, all but the price, for that reason. */
export type ResultadoFicha = "bien" | "sin-precio" | "sin-migrar" | "fallo";

async function parchearFicha(id: string, cambios: Partial<Seguimiento>, si?: Estado[]): Promise<ResultadoFicha> {
  const filtro = si ? `&estado=in.(${si.join(",")})` : "";
  const { respuesta, codigo } = await pedir(`aplicaciones?id=eq.${encodeURIComponent(id)}${filtro}&select=id`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ ...cambios, actualizada: new Date().toISOString() }),
  });
  if (codigo && SIN_COLUMNA.includes(codigo)) return "sin-migrar";
  const filas: unknown = await respuesta?.json().catch(() => null);
  return Array.isArray(filas) && filas.length === 1 ? "bien" : "fallo";
}

/**
 * The same, for what the team changes by hand. Before the migration the price is left out and the rest is saved,
 * so closing a lead keeps working, and «sin-precio» says so if there was one. «sin-migrar»: it was all there was.
 */
export async function guardarCambios(id: string, cambios: Partial<Seguimiento>): Promise<ResultadoFicha> {
  const resultado = await parchearFicha(id, cambios);
  if (resultado !== "sin-migrar") return resultado;
  const resto = { ...cambios };
  delete resto.precio;
  if (Object.keys(resto).length === 0) return "sin-migrar";
  const sinEl = await parchearFicha(id, resto);
  return sinEl === "bien" && cambios.precio != null ? "sin-precio" : sinEl;
}

// ---------- History ----------

/** Adds a line to the history of a lead. «repetido»: it was already there and it only counts once. */
export async function anotar(
  aplicacion: string,
  tipo: TipoWeb | TipoEquipo | TipoEnvio,
  detalle = "",
  quien: "equipo" | null = null,
): Promise<"nuevo" | "repetido" | "fallo"> {
  const { respuesta, codigo } = await pedir("movimientos", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ aplicacion, tipo, detalle, quien }),
  });
  return respuesta ? "nuevo" : codigo === YA_ESTABA ? "repetido" : "fallo";
}

/** What the person did on the web. Booking a call moves her status by itself. */
export async function anotarDeLaWeb(aplicacion: string, tipo: TipoWeb, detalle = ""): Promise<void> {
  let resultado = await anotar(aplicacion, tipo, detalle);
  if (resultado === "fallo") {
    // The next page can load before the application itself is saved.
    await new Promise((seguir) => setTimeout(seguir, REINTENTO_MS));
    resultado = await anotar(aplicacion, tipo, detalle);
  }
  if (resultado === "nuevo" && tipo === "agendo") await actualizarFicha(aplicacion, { estado: "agendada" }, ["nueva", "contactada", "ausente"]);
}

/**
 * The same, for what she does in her roadmap: its link carries her code, not the id of the application.
 * The name is checked too, because two people can get the same short code.
 */
export async function anotarDelRoadmap({ codigo, nombre }: { codigo: string; nombre: string }, tipo: TipoWeb, detalle = ""): Promise<void> {
  const filas = await leer<{ id: string; nombre: string }>(`aplicaciones?select=id,nombre&codigo=eq.${encodeURIComponent(codigo)}&limit=5`);
  const fila = filas?.find((f) => f.nombre === nombre);
  if (fila) await anotarDeLaWeb(fila.id, tipo, detalle);
}

/** Notes that the roadmap mail went out (or failed) for an application. Never throws; no personal data in the detail. */
export async function anotarEnvio(
  aplicacion: string,
  tipo: TipoEnvio,
  resultado: { ok: true } | { ok: false; motivo: string },
  quien: "equipo" | null = null,
  cuando = new Date().toISOString(),
): Promise<void> {
  const que = resultado.ok ? "ok" : `error: ${resultado.motivo.replace(/\|/g, " ").slice(0, 130)}`;
  await anotar(aplicacion, tipo, `${que}|${cuando}`, quien);
}

/** A resend asked from the public roadmap page: it goes to the newest roadmap request of that email, if there is one. */
export async function anotarReenvioDeEmail(email: string, resultado: { ok: true } | { ok: false; motivo: string }): Promise<void> {
  const [fila] = (await leer<{ id: string }>(`aplicaciones?select=id&email=eq.${encodeURIComponent(email)}&roadmap_url=not.is.null&order=fecha.desc&limit=1`)) ?? [];
  // Public and unauthenticated: one row per day and result, so asking again and again never fills her history.
  if (fila) await anotarEnvio(fila.id, "reenvio", resultado, null, hoy());
}

/** The email and personal roadmap link of an application. Null when it does not exist or could not be read. */
export async function leerContactoRoadmap(id: string): Promise<{ email: string; roadmap_url: string | null } | null> {
  const filas = await leer<{ email: string; roadmap_url: string | null }>(`aplicaciones?select=email,roadmap_url&id=eq.${encodeURIComponent(id)}&limit=1`);
  return filas?.[0] ?? null;
}

/** Today in Argentina, «2026-12-19»: what can happen every day is counted once a day. */
export function hoy(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires" }).format(new Date());
}

// ---------- Sales ----------

/** The columns that only exist after the migration (supabase/aplicaciones.sql). */
type DeMano = { pesos: number | null; comprobante: string | null; cargada_por: Closer; nombre: string; telefono: string; medio: string };
/** «sin-migrar»: the table has no columns for what is loaded by hand yet. «sin-cerrar»: saved, but her lead was not updated. */
export type ResultadoCompra = { resultado: "guardada" | "sin-migrar" | "sin-cerrar" | "fallo"; lead: string | null };

/** Postgres and PostgREST codes of a column that does not exist. */
const SIN_COLUMNA = ["42703", "PGRST204"];

/** A payment that still counts, of the same person, for the same thing and amount, less than a week apart: likely the same one loaded twice. */
export async function pagoParecido({ pago, email, nivel, monto, pesos, fecha }: { pago: string; email: string; nivel: string; monto: number | null; pesos: number | null; fecha?: string }): Promise<string | null> {
  const suyos = await leer<CompraCruda>(`compras?select=*&email=eq.${encodeURIComponent(email)}&nivel=eq.${encodeURIComponent(nivel)}&order=fecha.desc&limit=20`);
  const cuando = fecha ? Date.parse(fecha) : Date.now();
  const igual = suyos?.find(
    (c) => c.pago !== pago && !c.anulada && Number(c.monto ?? 0) === (monto ?? 0) && Number(c.pesos ?? 0) === (pesos ?? 0) && Math.abs(Date.parse(c.fecha) - cuando) < 7 * 24 * 3600_000,
  );
  return igual?.fecha ?? null;
}

/** The lead with that email: null if there is none, undefined if it could not be read. */
async function leadDe(email: string): Promise<{ id: string; nombre: string } | null | undefined> {
  const suyos = await leer<{ id: string; inversion: string; nombre: string }>(`aplicaciones?select=id,inversion,nombre&email=eq.${encodeURIComponent(email)}&order=fecha.desc&limit=20`);
  // Her application goes before the gift she may have asked for later, which does not ask the investment.
  return suyos ? (suyos.find((l) => l.inversion) ?? suyos[0] ?? null) : undefined;
}

/** The lead with that id: null if there is none, undefined if it could not be read. */
async function leadPorId(id: string): Promise<{ id: string; nombre: string } | null | undefined> {
  const filas = await leer<{ id: string; nombre: string }>(`aplicaciones?select=id,nombre&id=eq.${encodeURIComponent(id)}&limit=1`);
  return filas ? (filas[0] ?? null) : undefined;
}

/**
 * A sale in Whop, or a payment loaded by hand: goes to the lead with that email, if there is one. The same sale
 * twice counts once. «estricto» (by hand): if the lead cannot be looked up, nothing is saved, so it is not left loose by mistake.
 * «leadId»: the lead whose sheet the payment was loaded from; if it exists it wins over the email, since the person
 * may have paid with another one. If it does not exist, the email lookup is used.
 */
export async function guardarCompra(
  compra: { pago: string; email: string; nivel: string; monto: number | null; fecha?: string } & Partial<DeMano>,
  estricto = false,
  leadId?: string,
): Promise<ResultadoCompra> {
  const deLaFicha = leadId ? await leadPorId(leadId) : null;
  // The sheet could not be read: do not guess by email, the closer retries.
  if (deLaFicha === undefined && estricto) return { resultado: "fallo", lead: null };
  const lead = deLaFicha ?? (await leadDe(compra.email));
  if (lead === undefined && estricto) return { resultado: "fallo", lead: null };
  const { respuesta: guardada, codigo } = await pedir("compras?on_conflict=pago", {
    method: "POST",
    headers: { Prefer: "return=minimal,resolution=ignore-duplicates" },
    body: JSON.stringify({ ...compra, aplicacion: lead?.id ?? null }),
  });
  if (!guardada) console.error(`COMPRA_SIN_PANEL ${compra.pago}`);
  if (!guardada) return { resultado: codigo && SIN_COLUMNA.includes(codigo) ? "sin-migrar" : "fallo", lead: null };
  if (lead && !(await asentarCompra(lead.id, compra))) return { resultado: "sin-cerrar", lead: lead.nombre };
  return { resultado: "guardada", lead: lead?.nombre ?? null };
}

/** Is there a payment with this id? Null if it could not be read. */
export async function existeCompra(pago: string): Promise<boolean | null> {
  const filas = await leer(`compras?select=pago&pago=eq.${encodeURIComponent(pago)}&limit=1`);
  return filas && filas.length > 0;
}

/**
 * Closes the lead with a sale from Whop. A reservation leaves her waiting for the rest instead. False if the
 * lead could not be updated: nothing is noted then.
 */
async function asentarCompra(id: string, { pago, nivel }: { pago: string; nivel: string }): Promise<boolean> {
  // Whop repeats the notice for days if the mail fails: by then a closer may have corrected the lead by hand.
  const esReserva = leerReserva(nivel) !== null;
  const anotada = await leer(`movimientos?select=id&aplicacion=eq.${id}&tipo=eq.${esReserva ? "reserva" : "compro"}&detalle=eq.${encodeURIComponent(pago)}&limit=1`);
  if (anotada && anotada.length > 0) return true;
  if (esReserva) {
    // Whoever already bought stays as she is.
    await actualizarFicha(id, { estado: "pago", motivo: null }, ["nueva", "contactada", "agendada", "ausente", "descartada"]);
    return (await anotar(id, "reserva", pago)) !== "fallo";
  }
  // Adds up everything she bought: an upgrade does not erase the first sale.
  const total = await sumaDeCompras(id);
  if (!(await actualizarFicha(id, { estado: "compro", ...(total ? { venta: total } : {}) }))) return false;
  await anotar(id, "venta", `${nivel}:${total || 0}`);
  // Last: if something failed halfway, the next notice does it all again.
  await anotar(id, "compro", pago);
  return true;
}

/**
 * Gives a Whop sale without an owner to the lead who paid with another email. False if somebody else already
 * took it, or if the lead could not be closed: then the sale goes back to the list, to try again.
 */
export async function unirCompra(id: string, pago: string): Promise<boolean> {
  const suya = `compras?pago=eq.${encodeURIComponent(pago)}`;
  const { respuesta } = await pedir(`${suya}&aplicacion=is.null&select=pago,nivel`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ aplicacion: id }),
  });
  const [compra] = ((await respuesta?.json().catch(() => null)) ?? []) as { pago: string; nivel: string }[];
  if (!compra) return false;
  // One loaded by hand may have been hers before a correction took it away: what her history says is not enough there.
  const reserva = leerReserva(compra.nivel) !== null;
  const bien = pago.startsWith("manual-")
    ? (await anotar(id, reserva ? "reserva" : "compro", pago)) !== "fallo" && (await acomodarLead(id, { cerrar: !reserva, reabrir: false, sumar: true }))
    : await asentarCompra(id, compra);
  if (bien) return true;
  await pedir(`${suya}&aplicacion=eq.${id}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ aplicacion: null }) });
  return false;
}

/** Which ticket a reservation is for, or none yet. False if there is no such reservation or it could not be saved. */
export async function definirReserva(pago: string, ticket: Ticket | null): Promise<boolean> {
  const suya = `compras?pago=eq.${encodeURIComponent(pago)}`;
  const [compra] = (await leer<{ nivel: string }>(`${suya}&select=nivel&limit=1`)) ?? [];
  const reserva = compra && leerReserva(compra.nivel);
  if (!reserva) return false;
  const { respuesta } = await pedir(suya, {
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ nivel: nivelDeReserva(reserva.pesos, ticket) }),
  });
  return respuesta !== null;
}

/** What the table holds, as it comes: «select=*» keeps working before the migration, when some columns are missing. */
type CompraCruda = Omit<CompraGuardada, "comprobante" | "cargada_por"> & { comprobante?: string | null; cargada_por?: string | null; anulada?: string | null };

/** One payment as the table holds it, or null. */
export async function leerCompraCruda(pago: string): Promise<(CompraCruda & { anulada?: string | null }) | null> {
  return ((await leer<CompraCruda>(`compras?select=*&pago=eq.${encodeURIComponent(pago)}&limit=1`)) ?? [])[0] ?? null;
}

/** Marks what went out (mail, access) or was cut. True if the payment exists and it was saved. */
export async function marcarCompra(pagos: string[], cambios: Partial<Record<"mail_en" | "acceso_en" | "cortada", string | null>>, solo?: { nivel: string }): Promise<boolean> {
  const lista = pagos.map(encodeURIComponent).join(",");
  const { respuesta } = await pedir(`compras?pago=in.(${lista})${solo ? `&nivel=eq.${solo.nivel}` : ""}&select=pago`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(cambios),
  });
  const filas: unknown = await respuesta?.json().catch(() => null);
  return Array.isArray(filas) && filas.length > 0;
}

const aIngreso = (c: CompraCruda): IngresoGuardado => ({
  pago: c.pago,
  fecha: c.fecha,
  email: c.email,
  nivel: c.nivel,
  monto: c.monto === null ? null : Number(c.monto),
  aplicacion: c.aplicacion,
  pesos: c.pesos == null ? null : Number(c.pesos),
  comprobante: Boolean(c.comprobante),
  cargada_por: esCloser(c.cargada_por) ? c.cargada_por : null,
  nombre: c.nombre ?? null,
  telefono: c.telefono ?? null,
  medio: c.medio ?? null,
  mail_en: c.mail_en ?? null,
  acceso_en: c.acceso_en ?? null,
  cortada: c.cortada ?? null,
  anulada: c.anulada ?? null,
});

/** Everything she bought, in dollars; the voided ones do not count. Null if it could not be read. */
async function sumaDeCompras(aplicacion: string): Promise<number | null> {
  const compras = await leer<CompraCruda>(`compras?select=*&aplicacion=eq.${aplicacion}`);
  return compras?.reduce((suma, c) => suma + (c.anulada ? 0 : Number(c.monto ?? 0)), 0) ?? null;
}

const leerTodas = async () => (await leer<CompraCruda>(`compras?select=*&order=fecha.desc&limit=${TOPE}`))?.map(aIngreso) ?? null;

/** The payments that count: the voided ones are left out of every total, sheet and list. */
export async function leerCompras(): Promise<CompraGuardada[] | null> {
  return (await leerTodas())?.filter((c) => !c.anulada) ?? null;
}

export const leerIngresos = leerTodas;

/** The same as leerCompras, page by page: every payment, past the 1.000 rows of one read. */
export async function leerComprasSinTope(): Promise<CompraGuardada[] | null> {
  const todas: CompraCruda[] = [];
  for (let desde = 0; ; desde += TOPE) {
    const pagina = await leer<CompraCruda>(`compras?select=*&order=fecha.desc,pago.desc&limit=${TOPE}&offset=${desde}`);
    if (!pagina) return null;
    todas.push(...pagina);
    if (pagina.length < TOPE) return todas.map(aIngreso).filter((c) => !c.anulada);
  }
}

/** Where the receipt of a payment is saved. Null if there is none or it could not be read. */
export async function leerRutaComprobante(pago: string): Promise<string | null> {
  const filas = await leer<{ comprobante?: string | null }>(`compras?select=*&pago=eq.${encodeURIComponent(pago)}&limit=1`);
  return filas?.[0]?.comprobante ?? null;
}

/**
 * Voids a payment loaded by hand: it stays in the list and leaves every total. The venta of her lead is added up
 * again from what remains; her status is left as it is. «sin-recalcular»: voided, but the lead could not be updated.
 */
export async function anularCompra(pago: string): Promise<"bien" | "sin-recalcular" | "fallo"> {
  const [compra] = (await leer<CompraCruda>(`compras?select=*&pago=eq.${encodeURIComponent(pago)}&limit=1`)) ?? [];
  if (!compra || compra.anulada) return "fallo";
  const { respuesta } = await pedir(`compras?pago=eq.${encodeURIComponent(pago)}&anulada=is.null&select=pago`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ anulada: new Date().toISOString() }),
  });
  const filas: unknown = await respuesta?.json().catch(() => null);
  if (!Array.isArray(filas) || filas.length !== 1) return "fallo";
  if (!compra.aplicacion) return "bien";
  const nota = `Se anuló el pago anotado a mano: ${queDice(compra.nivel)}${compra.monto ? `, USD ${Number(compra.monto)}` : ""}`;
  await anotar(compra.aplicacion, "nota", nota, "equipo");
  const quedan = (await leer<CompraCruda>(`compras?select=*&aplicacion=eq.${compra.aplicacion}`))?.filter((c) => !c.anulada);
  const conTicket = quedan?.some((c) => !leerReserva(c.nivel));
  // Reservations only add up once there is a ticket. Without one, what her lead says was typed by a closer: it stays.
  if (quedan && !conTicket && leerReserva(compra.nivel)) return "bien";
  const total = conTicket ? quedan?.reduce((suma, c) => suma + Number(c.monto ?? 0), 0) : null;
  if (quedan && (await actualizarFicha(compra.aplicacion, { venta: total || null }))) return "bien";
  console.error(`INGRESO_SIN_RECALCULAR ${pago}`);
  return "sin-recalcular";
}

const enPalabras = ({ nivel, monto }: { nivel: string; monto: number | null }) => `${queDice(nivel)}${monto ? `, USD ${Number(monto)}` : ""}`;

/**
 * Corrects a payment loaded by hand, in its own row. With another email it moves to the lead with that email, and
 * both leads are added up again. The caller delivers again when the email or the ticket changed: here only the
 * marks of what had gone out are cleared. «sin-cerrar»: corrected, but a lead could not be updated.
 */
export async function corregirCompra(
  antes: CompraCruda,
  compra: { pago: string; email: string; nivel: string; monto: number | null; fecha: string } & Partial<DeMano>,
): Promise<ResultadoCompra["resultado"]> {
  const cambia = queCambia(antes, compra);
  const reserva = leerReserva(compra.nivel);
  // The ticket a reservation is for is chosen in the sheet, not in this form: it is kept.
  const nivel = reserva ? nivelDeReserva(reserva.pesos, leerReserva(antes.nivel)?.ticket) : compra.nivel;

  let aplicacion = antes.aplicacion;
  if (cambia.mail) {
    const lead = await leadDe(compra.email);
    if (lead === undefined) return "fallo";
    if (lead) aplicacion = lead.id;
    else if (aplicacion) {
      // Somebody joined it by hand to a lead with another email: that still holds. If it got there by the email, it does not.
      const [suyo] = (await leer<{ email: string }>(`aplicaciones?select=email&id=eq.${aplicacion}&limit=1`)) ?? [];
      if (!suyo) return "fallo";
      if (suyo.email.toLowerCase() === antes.email.toLowerCase()) aplicacion = null;
    }
  }

  const { respuesta, codigo } = await pedir(`compras?pago=eq.${encodeURIComponent(compra.pago)}&anulada=is.null&select=pago`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({
      ...compra,
      nivel,
      aplicacion,
      ...(cambia.mail || cambia.ticket ? { mail_en: null } : {}),
      ...(cambia.mail ? { acceso_en: null, cortada: null } : {}),
    }),
  });
  const filas: unknown = await respuesta?.json().catch(() => null);
  if (codigo) return SIN_COLUMNA.includes(codigo) ? "sin-migrar" : "fallo";
  // Without an answer it may have been saved all the same: then the leads still have to be added up.
  if (!Array.isArray(filas) ? !(await quedoAsi({ ...compra, nivel })) : filas.length !== 1) return "fallo";

  const eraTicket = !leerReserva(antes.nivel);
  const seFue = antes.aplicacion !== aplicacion;
  let bien = true;
  if (antes.aplicacion && seFue) {
    await anotar(antes.aplicacion, "nota", `Se corrigió un pago anotado a mano: no era de esta persona (${enPalabras(antes)})`, "equipo");
    bien = await acomodarLead(antes.aplicacion, { cerrar: false, reabrir: eraTicket, sumar: true });
  }
  if (aplicacion && (seFue || cambia.ticket || cambia.monto)) {
    if (seFue) await anotar(aplicacion, reserva ? "reserva" : "compro", compra.pago);
    else await anotar(aplicacion, "nota", `Se corrigió un pago anotado a mano. Antes: ${enPalabras(antes)}. Ahora: ${enPalabras({ nivel, monto: compra.monto })}`, "equipo");
    const cerrar = !reserva && (seFue || !eraTicket);
    bien = (await acomodarLead(aplicacion, { cerrar, reabrir: !seFue && eraTicket, sumar: cerrar || seFue || cambia.monto })) && bien;
  }
  if (!bien) console.error(`INGRESO_SIN_RECALCULAR ${compra.pago}`);
  return bien ? "guardada" : "sin-cerrar";
}

/** Does the table already hold this correction? */
async function quedoAsi(compra: { pago: string; email: string; nivel: string; monto: number | null; fecha: string } & Partial<DeMano>): Promise<boolean> {
  const ahora = await leerCompraCruda(compra.pago);
  if (!ahora || ahora.anulada || Object.values(queCambia(ahora, compra)).some(Boolean) || Date.parse(ahora.fecha) !== Date.parse(compra.fecha)) return false;
  return (["nombre", "telefono", "medio", "cargada_por", "comprobante"] as const).every((campo) => compra[campo] === undefined || (ahora[campo] ?? null) === compra[campo]);
}

type Acomodo = { cerrar: boolean; reabrir: boolean; sumar: boolean };
/** With one retry: by now the payment is already corrected, and nothing else would add the lead up again. */
const acomodarLead = async (id: string, como: Acomodo) => (await acomodarUnaVez(id, como)) || (await acomodarUnaVez(id, como));

/**
 * Leaves a lead as her payments say, after one was corrected. «cerrar»: she has a ticket she did not have.
 * «reabrir»: the payment that changed was a ticket, so without any other the sale is gone. If it was not, a sale
 * that a closer typed by hand stays as it is. «sumar»: the money changed too, not only which ticket it was.
 */
async function acomodarUnaVez(id: string, { cerrar, reabrir, sumar }: Acomodo): Promise<boolean> {
  const quedan = (await leer<CompraCruda>(`compras?select=*&aplicacion=eq.${id}`))?.filter((c) => !c.anulada);
  const [lead] = (await leer<{ estado: Estado; venta: number | null }>(`aplicaciones?select=estado,venta&id=eq.${id}&limit=1`)) ?? [];
  if (!quedan || !lead) return false;
  const tickets = quedan.map((c) => c.nivel).filter(esTicket);
  if (tickets.length > 0) {
    const total = sumar ? quedan.reduce((suma, c) => suma + Number(c.monto ?? 0), 0) : Number(lead.venta ?? 0);
    if (sumar && !(await actualizarFicha(id, { venta: total || null, ...(cerrar ? { estado: "compro", motivo: null } : {}) }))) return false;
    // By the team: the same ticket and amount can come back, and what the person does counts once per detail.
    const mayor = tickets.reduce((a, b) => (TICKETS[b].precio > TICKETS[a].precio ? b : a));
    return (await anotar(id, "venta", `${mayor}:${total}`, "equipo")) !== "fallo";
  }
  if (reabrir) return lead.estado !== "compro" || actualizarFicha(id, { estado: quedan.length > 0 ? "pago" : "contactada", venta: null });
  if (quedan.length > 0) return lead.estado === "compro" || lead.estado === "pago" || actualizarFicha(id, { estado: "pago", motivo: null });
  return lead.estado !== "pago" || actualizarFicha(id, { estado: "contactada" });
}

// ---------- Form funnel ----------

/** How far this visit got. The browser only sends it when it moves forward. */
export async function guardarPaso(sesion: string, paso: number, link: string): Promise<void> {
  await pedir("recorridos?on_conflict=sesion", {
    method: "POST",
    headers: { Prefer: "return=minimal,resolution=merge-duplicates" },
    // Without a tag it is left out, so it never erases the one this visit already had.
    body: JSON.stringify({ sesion, paso, ...(link && { link }) }),
  });
}

/** How many visits stopped at each step, by the link they came with. */
export type TramoEmbudo = { paso: number; personas: number; link: string };

export function leerEmbudo(): Promise<TramoEmbudo[] | null> {
  return leer("embudo?select=paso,personas,link");
}
