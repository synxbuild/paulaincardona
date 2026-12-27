import "server-only";

import type { FilaHipnosis } from "@/components/equipo/hipnosis";
import { pedir } from "./panel";

/**
 * The public.hipnosis table (supabase/hipnosis.sql), with the same server-only client as the panel. The SQL is run
 * by hand: until then every read says «sin-tabla» and the pages show a notice instead of breaking.
 */

export type Lectura<T> = { ok: true; datos: T } | { ok: false; motivo: "sin-tabla" | "fallo" };

/** PostgREST and Postgres codes of a table that does not exist. */
const SIN_TABLA = ["PGRST205", "42P01"];

async function filas(ruta: string, opciones?: RequestInit): Promise<Lectura<FilaHipnosis[]>> {
  const { respuesta, codigo } = await pedir(ruta, opciones);
  if (codigo && SIN_TABLA.includes(codigo)) return { ok: false, motivo: "sin-tabla" };
  const datos: unknown = await respuesta?.json().catch(() => null);
  return Array.isArray(datos) ? { ok: true, datos: datos as FilaHipnosis[] } : { ok: false, motivo: "fallo" };
}

const COLUMNAS_LISTA =
  "clave,lead_id,email,nombre,ticket,respuestas,respondida_en,revisar,revisada_en,aprobado_en,audio_ruta,audio_en,enviada_en,enviada_por,escuchada_en,descargada_en,bloqueada,agregada_a_mano,creada_en";

export const TOPE_FILAS = 1000;

/** Every row without its script, which only the open profile needs. */
export const leerFilas = (): Promise<Lectura<Omit<FilaHipnosis, "guion">[]>> => filas(`hipnosis?select=${COLUMNAS_LISTA}&order=creada_en.desc&limit=${TOPE_FILAS}`);

/** One row by a column, or null. */
export async function buscarFila(columna: "clave" | "lead_id" | "email", valor: string): Promise<Lectura<FilaHipnosis | null>> {
  const leidas = await filas(`hipnosis?select=*&${columna}=eq.${encodeURIComponent(valor)}&limit=1`);
  return leidas.ok ? { ok: true, datos: leidas.datos[0] ?? null } : leidas;
}

export type FilaNueva = Pick<FilaHipnosis, "clave" | "lead_id" | "email" | "nombre" | "ticket"> & { agregada_a_mano?: boolean };

/** Creates her row if it is not there yet; never changes an existing one. Returns the row that is hers. */
export async function asegurarFila(nueva: FilaNueva): Promise<Lectura<FilaHipnosis>> {
  const creada = await filas("hipnosis?on_conflict=clave", {
    method: "POST",
    headers: { Prefer: "return=representation,resolution=ignore-duplicates" },
    body: JSON.stringify(nueva),
  });
  if (!creada.ok && creada.motivo === "sin-tabla") return creada;
  if (creada.ok && creada.datos[0]) return { ok: true, datos: creada.datos[0] };
  // It was already there, under this key or under her mail (the mail is unique).
  for (const [columna, valor] of [["clave", nueva.clave], ["email", nueva.email]] as const) {
    const suya = await buscarFila(columna, valor);
    if (!suya.ok) return suya;
    if (suya.datos) return { ok: true, datos: suya.datos };
  }
  return { ok: false, motivo: "fallo" };
}

/** «si»: more PostgREST conditions. True only if one row matched and was saved. */
export async function actualizarFila(clave: string, cambios: Partial<FilaHipnosis>, si = ""): Promise<boolean> {
  const guardadas = await filas(`hipnosis?clave=eq.${encodeURIComponent(clave)}${si}&select=*`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(cambios),
  });
  return guardadas.ok && guardadas.datos.length === 1;
}
