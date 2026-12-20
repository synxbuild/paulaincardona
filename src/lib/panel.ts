import "server-only";

import { leerReserva, nivelDeReserva, type Closer, type Estado, type Motivo, type Ticket } from "@/components/equipo/contenido";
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
export type TipoWeb = "whatsapp" | "calendario" | "agendo" | "roadmap" | "capitulo" | "termino" | "firma" | "pdf" | "practica" | "reserva" | "compro";
/** What the team does in the panel. */
export type TipoEquipo = "chat" | "escribio" | "nota" | "estado" | "asignada" | "proximo" | "venta";

export type Movimiento = { tipo: TipoWeb | TipoEquipo; detalle: string; fecha: string; /** Null: the person herself, on the web. */ quien: "equipo" | null };

export type Seguimiento = {
  estado: Estado;
  asignada: Closer | null;
  proximo: string | null;
  motivo: Motivo | null;
  venta: number | null;
};

export type FichaGuardada = Ficha & Seguimiento & { movimientos: Movimiento[] };
/** «nivel»: the ticket, or a reservation as nivelDeReserva writes it. «monto»: in dollars. */
export type CompraGuardada = { pago: string; fecha: string; email: string; nivel: string; monto: number | null; aplicacion: string | null };

/** How many leads the panel shows: Supabase never returns more than 1.000 rows at once. */
export const TOPE = 1000;

const ESPERA_MS = 6000;
const COLUMNAS =
  "id,fecha,codigo,nombre,email,telefono,pais,trato,camino,temperatura,puntos,maximo,perfil,inversion,compradora,respuestas,roadmap_url,asignada,origen,estado,proximo,motivo,venta,movimientos(tipo,detalle,fecha,quien)";

/** Postgres code of a row that was already saved: not a failure. */
const YA_ESTABA = "23505";
const REINTENTO_MS = 3000;

/** No answer when the panel is not configured or Supabase fails; «codigo» is the Postgres one, when there is one. */
async function pedir(ruta: string, opciones: RequestInit = {}): Promise<{ respuesta: Response | null; codigo?: string }> {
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

async function leer<T>(ruta: string): Promise<T[] | null> {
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
  const filtro = si ? `&estado=in.(${si.join(",")})` : "";
  const { respuesta } = await pedir(`aplicaciones?id=eq.${encodeURIComponent(id)}${filtro}&select=id`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ ...cambios, actualizada: new Date().toISOString() }),
  });
  const filas: unknown = await respuesta?.json().catch(() => null);
  return Array.isArray(filas) && filas.length === 1;
}

// ---------- History ----------

/** Adds a line to the history of a lead. «repetido»: it was already there and it only counts once. */
export async function anotar(
  aplicacion: string,
  tipo: TipoWeb | TipoEquipo,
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

/** Today in Argentina, «2026-12-19»: what can happen every day is counted once a day. */
export function hoy(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires" }).format(new Date());
}

// ---------- Sales ----------

/** A sale in Whop: goes to the lead with that email, if there is one. The same sale twice counts once. */
export async function guardarCompra(compra: { pago: string; email: string; nivel: string; monto: number | null }): Promise<void> {
  const suyos = (await leer<{ id: string; inversion: string }>(`aplicaciones?select=id,inversion&email=eq.${encodeURIComponent(compra.email)}&order=fecha.desc&limit=20`)) ?? [];
  // Her application goes before the gift she may have asked for later, which does not ask the investment.
  const lead = suyos.find((l) => l.inversion) ?? suyos.at(0);
  const { respuesta: guardada } = await pedir("compras?on_conflict=pago", {
    method: "POST",
    headers: { Prefer: "return=minimal,resolution=ignore-duplicates" },
    body: JSON.stringify({ ...compra, aplicacion: lead?.id ?? null }),
  });
  if (!guardada) console.error(`COMPRA_SIN_PANEL ${compra.pago}`);
  if (guardada && lead) await asentarCompra(lead.id, compra);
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
  const compras = await leer<{ monto: number | null }>(`compras?select=monto&aplicacion=eq.${id}`);
  const total = compras?.reduce((suma, c) => suma + Number(c.monto ?? 0), 0);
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
  if (await asentarCompra(id, compra)) return true;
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

export function leerCompras(): Promise<CompraGuardada[] | null> {
  return leer<CompraGuardada>(`compras?select=pago,fecha,email,nivel,monto,aplicacion&order=fecha.desc&limit=${TOPE}`);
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
