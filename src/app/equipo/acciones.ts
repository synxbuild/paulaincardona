"use server";

import { cookies } from "next/headers";
import { COOKIE_HIPNOSIS, COOKIE_HIPNOSIS_EQUIPO } from "@/lib/hipnosis-token";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { ENTRADA, LARGO_NOTA_EQUIPO, esCloser, esEstado, esMotivo, esTicket } from "@/components/equipo/contenido";
import { DIAS, idNota } from "@/components/roadmap/diario";
import { armarRoadmap } from "@/components/roadmap/perfiles";
import { leerDiario } from "@/lib/aplicaciones";
import { PAGO_MANUAL, aNumero, type Entrega } from "@/components/equipo/ingreso";
import { entregar } from "@/lib/entrega";
import { actualizarFicha, anotar, anularCompra, definirReserva, guardarCambios, leerLinkRoadmap, marcarCompra, unirCompra, type ResultadoFicha, type Seguimiento } from "@/lib/panel";
import { abrirSesion, cerrarSesion, haySesion } from "@/lib/panel-sesion";
import { leerToken } from "@/lib/roadmap-token";
import { conTrato } from "@/lib/trato";

export type EstadoEntrada = { error?: string };

/** What the panel can change of a lead. An empty text clears the field. «ticket»: what was sold, only with «compro» and the amount. */
export type Cambios = { estado?: string; asignada?: string; proximo?: string; motivo?: string; venta?: string; precio?: string; ticket?: string };

/** What she wrote in her daily practice, by day: the moment, the question she answered and her text. */
export type DiaDePractica = { dia: number; notas: { momento: string; pregunta: string; texto: string }[] };

const ESPERA_TRAS_ERROR_MS = 1000;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
/** What a date and time field sends. It is always Argentine time, wherever the closer is. */
const FECHA_Y_HORA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const VENTA_MAXIMA = 100_000;

export async function entrar(_anterior: EstadoEntrada, datos: FormData): Promise<EstadoEntrada> {
  if (!(await abrirSesion(String(datos.get("clave") ?? "").slice(0, 200)))) {
    // Slows down anyone trying passwords one after the other.
    await new Promise((seguir) => setTimeout(seguir, ESPERA_TRAS_ERROR_MS));
    return { error: ENTRADA.error };
  }
  redirect("/equipo");
}

export async function salir() {
  await cerrarSesion();
  // A student's page opened as the team must not stay on this device, or its plays would count as hers.
  const jar = await cookies();
  if (jar.has(COOKIE_HIPNOSIS_EQUIPO)) {
    jar.delete(COOKIE_HIPNOSIS_EQUIPO);
    jar.delete(COOKIE_HIPNOSIS);
  }
  redirect("/equipo");
}

/** An amount in dollars: null if empty, undefined if it is not one. */
function leerDolares(texto: string): number | null | undefined {
  if (texto.trim() === "") return null;
  const monto = aNumero(texto);
  return monto >= 0 && monto <= VENTA_MAXIMA ? monto : undefined;
}

/** Only what is valid. Null if something is not: nothing is saved by halves. */
function validar(cambios: Cambios): Partial<Seguimiento> | null {
  const validos: Partial<Seguimiento> = {};
  const { estado, asignada, proximo, motivo, venta, precio, ticket } = cambios;
  if (ticket !== undefined && (!esTicket(ticket) || estado !== "compro" || !venta?.trim())) return null;
  if (estado !== undefined) {
    if (!esEstado(estado)) return null;
    validos.estado = estado;
    // The reason only makes sense while the lead is lost.
    if (estado !== "descartada") validos.motivo = null;
  }
  if (asignada !== undefined) {
    if (asignada !== "" && !esCloser(asignada)) return null;
    validos.asignada = asignada === "" ? null : asignada;
  }
  if (motivo !== undefined) {
    if (motivo !== "" && !esMotivo(motivo)) return null;
    validos.motivo = motivo === "" ? null : motivo;
  }
  if (proximo !== undefined) {
    const fecha = proximo === "" ? null : FECHA_Y_HORA.test(proximo) ? new Date(`${proximo}:00-03:00`) : undefined;
    if (fecha === undefined || Number.isNaN(fecha?.getTime())) return null;
    validos.proximo = fecha?.toISOString() ?? null;
  }
  if (venta !== undefined) {
    const monto = leerDolares(venta);
    if (monto === undefined) return null;
    validos.venta = monto;
  }
  if (precio !== undefined) {
    const monto = leerDolares(precio);
    if (monto === undefined) return null;
    validos.precio = monto;
  }
  return Object.keys(validos).length > 0 ? validos : null;
}

/** Saves the follow-up of a lead and leaves it in her history. */
export async function guardarSeguimiento(id: string, cambios: Cambios): Promise<ResultadoFicha> {
  if (!(await haySesion()) || typeof id !== "string" || !UUID.test(id) || !cambios || typeof cambios !== "object") return "fallo";
  if (Object.values(cambios).some((valor) => typeof valor !== "string")) return "fallo";
  const validos = validar(cambios);
  if (!validos) return "fallo";
  const resultado = await guardarCambios(id, validos);
  if (resultado !== "bien" && resultado !== "sin-precio") return resultado;
  if (cambios.ticket) await anotar(id, "venta", `${cambios.ticket}:${validos.venta}`, "equipo");
  else if (validos.estado) await anotar(id, "estado", validos.estado, "equipo");
  if (validos.asignada !== undefined) await anotar(id, "asignada", validos.asignada ?? "", "equipo");
  if (validos.proximo) await anotar(id, "proximo", validos.proximo, "equipo");
  // Brings the list again, with what the rest of the team changed in the meantime.
  refresh();
  return resultado;
}

/** The agreed price of her sale, in dollars. Empty: back to the list price of her ticket. */
export async function guardarPrecio(id: string, precio: string): Promise<ResultadoFicha> {
  if (!(await haySesion()) || typeof id !== "string" || !UUID.test(id) || typeof precio !== "string") return "fallo";
  const validos = validar({ precio });
  if (!validos) return "fallo";
  const resultado = await guardarCambios(id, validos);
  refresh();
  return resultado;
}

/** She paid in Whop with another email: the sale goes to her and the lead closes with it. */
export async function unirPago(id: string, pago: string): Promise<boolean> {
  if (!(await haySesion()) || typeof id !== "string" || !UUID.test(id) || typeof pago !== "string" || !pago) return false;
  const bien = await unirCompra(id, pago);
  // Either way: if it failed, somebody may have taken it, and the list has to say so.
  refresh();
  return bien;
}

/** Which ticket a reservation is for. An empty one leaves it undefined again. */
export async function elegirTicketDeReserva(pago: string, ticket: string): Promise<boolean> {
  if (!(await haySesion()) || typeof pago !== "string" || !pago || (ticket !== "" && !esTicket(ticket))) return false;
  const bien = await definirReserva(pago, ticket === "" ? null : ticket);
  refresh();
  return bien;
}

/** Voids a payment loaded by hand. Whop ones cannot be voided here. «sin-recalcular»: voided, but her lead keeps its old amount. */
export async function anularIngreso(pago: string): Promise<"bien" | "sin-recalcular" | "fallo"> {
  if (!(await haySesion()) || typeof pago !== "string" || !PAGO_MANUAL.test(pago)) return "fallo";
  const resultado = await anularCompra(pago);
  refresh();
  return resultado;
}

/** Runs only what is missing of the mail and the access of a payment loaded by hand. Null if it cannot be done. */
export async function reintentarEntrega(pago: string): Promise<Entrega | null> {
  if (!(await haySesion()) || typeof pago !== "string" || !PAGO_MANUAL.test(pago)) return null;
  const resultado = await entregar(pago);
  refresh();
  return resultado;
}

/** «Ya se lo di»: the access was given by hand in Tiendup. */
export async function marcarAccesoDado(pago: string): Promise<boolean> {
  if (!(await haySesion()) || typeof pago !== "string" || !PAGO_MANUAL.test(pago)) return false;
  const bien = await marcarCompra([pago], { acceso_en: new Date().toISOString() });
  refresh();
  return bien;
}

/** Her 3-month access was cut in Tiendup («cortada») or that was a mistake. Only the payments of the USD 247 ticket. */
export async function cortarAcceso(pagos: string[], cortada: boolean): Promise<boolean> {
  if (!(await haySesion()) || !Array.isArray(pagos) || pagos.length === 0 || pagos.length > 20 || typeof cortada !== "boolean") return false;
  if (!pagos.every((p) => typeof p === "string" && /^[\w-]{1,80}$/.test(p))) return false;
  const bien = await marcarCompra(pagos, { cortada: cortada ? new Date().toISOString() : null }, { nivel: "247" });
  refresh();
  return bien;
}

/** Adds a note to the history. Notes are never erased nor replaced: two people can write at once. */
export async function agregarNota(id: string, texto: string): Promise<boolean> {
  if (!(await haySesion()) || typeof id !== "string" || !UUID.test(id) || typeof texto !== "string") return false;
  const nota = texto.trim().slice(0, LARGO_NOTA_EQUIPO);
  if (!nota || (await anotar(id, "nota", nota, "equipo")) !== "nuevo") return false;
  refresh();
  return true;
}

/**
 * «chat»: the closer opened the lead's WhatsApp from the panel. «escribio»: the lead wrote to the team, which
 * only the closer can see. Either way the conversation has started, so a new lead moves on by itself.
 */
export async function marcarContacto(id: string, tipo: "chat" | "escribio"): Promise<boolean> {
  if (!(await haySesion()) || typeof id !== "string" || !UUID.test(id) || (tipo !== "chat" && tipo !== "escribio")) return false;
  if ((await anotar(id, tipo, "", "equipo")) !== "nuevo") return false;
  await actualizarFicha(id, { estado: "contactada" }, ["nueva"]);
  refresh();
  return true;
}

/**
 * What a lead wrote in her daily practice, only the days with something written. It lives in the private Blob,
 * not in Supabase, and its key travels inside her roadmap link: it is opened here and only the texts go out.
 * Null if it could not be read.
 */
export async function leerPractica(id: string): Promise<DiaDePractica[] | null> {
  if (!(await haySesion()) || typeof id !== "string" || !UUID.test(id)) return null;
  const link = await leerLinkRoadmap(id);
  const datos = leerToken(link?.split("/").pop());
  const roadmap = datos && armarRoadmap(datos.perfil);
  if (!datos?.clave || !roadmap) return null;
  const diario = await leerDiario(datos.codigo, datos.clave);
  if (!diario) return null;
  const momentos = conTrato(roadmap.nivel.dia, datos.trato ?? "f");
  return DIAS.map((dia) => ({
    dia,
    notas: momentos.flatMap(({ momento, pregunta }, i) => {
      const texto = diario[idNota(i, dia)]?.trim();
      return texto ? [{ momento, pregunta, texto }] : [];
    }),
  })).filter(({ notas }) => notas.length > 0);
}
