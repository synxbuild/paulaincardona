"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { ENTRADA, LARGO_NOTA_EQUIPO, esCloser, esEstado, esMiembro, esMotivo } from "@/components/equipo/contenido";
import { actualizarFicha, anotar, type Seguimiento } from "@/lib/panel";
import { abrirSesion, cerrarSesion, quienEntro } from "@/lib/panel-sesion";

export type EstadoEntrada = { error?: string; quien?: string };

/** What the panel can change of a lead. An empty text clears the field. */
export type Cambios = { estado?: string; asignada?: string; proximo?: string; motivo?: string; venta?: string };

const ESPERA_TRAS_ERROR_MS = 1000;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
/** What a date and time field sends. It is always Argentine time, wherever the closer is. */
const FECHA_Y_HORA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const VENTA_MAXIMA = 100_000;
/** «1.997» or «1,997»: here the separator marks the thousands, not the cents. */
const CON_MILES = /^\d{1,3}([.,]\d{3})+$/;

export async function entrar(_anterior: EstadoEntrada, datos: FormData): Promise<EstadoEntrada> {
  const quien = String(datos.get("quien") ?? "");
  if (!esMiembro(quien)) return { error: ENTRADA.sinNombre };
  if (!(await abrirSesion(String(datos.get("clave") ?? "").slice(0, 200), quien))) {
    // Slows down anyone trying passwords one after the other.
    await new Promise((seguir) => setTimeout(seguir, ESPERA_TRAS_ERROR_MS));
    return { error: ENTRADA.error, quien };
  }
  redirect("/equipo");
}

export async function salir() {
  await cerrarSesion();
  redirect("/equipo");
}

/** Only what is valid. Null if something is not: nothing is saved by halves. */
function validar(cambios: Cambios): Partial<Seguimiento> | null {
  const validos: Partial<Seguimiento> = {};
  const { estado, asignada, proximo, motivo, venta } = cambios;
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
    const texto = venta.trim();
    const monto = texto === "" ? null : Number(CON_MILES.test(texto) ? texto.replace(/[.,]/g, "") : texto.replace(",", "."));
    if (monto !== null && !(monto >= 0 && monto <= VENTA_MAXIMA)) return null;
    validos.venta = monto;
  }
  return Object.keys(validos).length > 0 ? validos : null;
}

/** Saves the follow-up of a lead and leaves it in her history. False if it could not be saved. */
export async function guardarSeguimiento(id: string, cambios: Cambios): Promise<boolean> {
  const quien = await quienEntro();
  if (!quien || typeof id !== "string" || !UUID.test(id) || !cambios || typeof cambios !== "object") return false;
  if (Object.values(cambios).some((valor) => typeof valor !== "string")) return false;
  const validos = validar(cambios);
  if (!validos || !(await actualizarFicha(id, validos))) return false;
  if (validos.estado) await anotar(id, "estado", validos.estado, quien);
  if (validos.asignada !== undefined) await anotar(id, "asignada", validos.asignada ?? "", quien);
  if (validos.proximo) await anotar(id, "proximo", validos.proximo, quien);
  // Brings the list again, with what the rest of the team changed in the meantime.
  refresh();
  return true;
}

/** Adds a note to the history. Notes are never erased nor replaced: two people can write at once. */
export async function agregarNota(id: string, texto: string): Promise<boolean> {
  const quien = await quienEntro();
  if (!quien || typeof id !== "string" || !UUID.test(id) || typeof texto !== "string") return false;
  const nota = texto.trim().slice(0, LARGO_NOTA_EQUIPO);
  if (!nota || (await anotar(id, "nota", nota, quien)) !== "nuevo") return false;
  refresh();
  return true;
}

/**
 * «chat»: the closer opened the lead's WhatsApp from the panel. «escribio»: the lead wrote to the team, which
 * only the closer can see. Either way the conversation has started, so a new lead moves on by itself.
 */
export async function marcarContacto(id: string, tipo: "chat" | "escribio"): Promise<boolean> {
  const quien = await quienEntro();
  if (!quien || typeof id !== "string" || !UUID.test(id) || (tipo !== "chat" && tipo !== "escribio")) return false;
  if ((await anotar(id, tipo, "", quien)) !== "nuevo") return false;
  await actualizarFicha(id, { estado: "contactada" }, ["nueva"]);
  refresh();
  return true;
}
