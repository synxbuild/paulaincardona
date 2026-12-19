import "server-only";

import type { Estado } from "@/components/equipo/contenido";
import type { Calificacion } from "@/components/aplicar/preguntas";

/**
 * Applications of /aplicar, in Supabase (table: supabase/aplicaciones.sql). The team reads them in
 * /equipo. Only the server gets here, with the secret key; the browser never talks to Supabase.
 *
 * Env vars (Vercel): SUPABASE_URL and SUPABASE_SECRET_KEY (sb_secret_…).
 */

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
  respuestas: { pregunta: string; respuesta: string }[];
  roadmap_url?: string | null;
  utm?: Record<string, string | null | undefined> | null;
};

export type FichaGuardada = Ficha & { estado: Estado; nota: string };

/** How many the panel shows: Supabase never returns more than 1.000 rows at once. */
export const TOPE = 1000;

const ESPERA_MS = 6000;
const COLUMNAS =
  "id,fecha,codigo,nombre,email,telefono,pais,trato,camino,temperatura,puntos,maximo,perfil,inversion,compradora,respuestas,roadmap_url,utm,estado,nota";

/** Null when the panel is not configured or Supabase fails. Never throws, and logs no personal data. */
async function pedir(consulta: string, opciones: RequestInit = {}): Promise<Response | null> {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const clave = process.env.SUPABASE_SECRET_KEY;
  if (!url || !clave) {
    console.error("PANEL_SIN_CONFIGURAR: faltan SUPABASE_URL o SUPABASE_SECRET_KEY");
    return null;
  }
  try {
    const respuesta = await fetch(`${url}/rest/v1/aplicaciones${consulta}`, {
      ...opciones,
      headers: { apikey: clave, "Content-Type": "application/json", ...opciones.headers },
      cache: "no-store",
      signal: AbortSignal.timeout(ESPERA_MS),
    });
    if (respuesta.ok) return respuesta;
    const error = (await respuesta.json().catch(() => null)) as { code?: string } | null;
    console.error(`PANEL_FALLO ${opciones.method ?? "GET"} ${respuesta.status} ${error?.code ?? ""}`);
  } catch (error) {
    console.error(`PANEL_ERROR ${opciones.method ?? "GET"} ${error instanceof Error ? error.name : "desconocido"}`);
  }
  return null;
}

/** Saves an application, with one retry. Never throws; true if it was saved. */
export async function guardarFicha(ficha: Ficha): Promise<boolean> {
  const guardar = () =>
    pedir("?on_conflict=id", {
      method: "POST",
      headers: { Prefer: "return=minimal,resolution=ignore-duplicates" },
      body: JSON.stringify(ficha),
    });
  return Boolean((await guardar()) ?? (await guardar()));
}

/** The newest first. Null when they could not be read. */
export async function leerFichas(): Promise<FichaGuardada[] | null> {
  const respuesta = await pedir(`?select=${COLUMNAS}&order=fecha.desc&limit=${TOPE}`);
  return respuesta ? ((await respuesta.json().catch(() => null)) as FichaGuardada[] | null) : null;
}

/** Saves what the team changed. True only if that application exists and was updated. */
export async function actualizarFicha(id: string, cambios: { estado?: Estado; nota?: string }): Promise<boolean> {
  const respuesta = await pedir(`?id=eq.${encodeURIComponent(id)}&select=id`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({ ...cambios, actualizada: new Date().toISOString() }),
  });
  const filas: unknown = await respuesta?.json().catch(() => null);
  return Array.isArray(filas) && filas.length === 1;
}
