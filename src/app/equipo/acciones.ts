"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { ENTRADA, LARGO_NOTA_EQUIPO, esEstado, type Estado } from "@/components/equipo/contenido";
import { actualizarFicha } from "@/lib/panel";
import { abrirSesion, cerrarSesion, haySesion } from "@/lib/panel-sesion";

export type EstadoEntrada = { error?: string };

const ESPERA_TRAS_ERROR_MS = 1000;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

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
  redirect("/equipo");
}

/** Saves the status or the note of one application. False if it could not be saved. */
export async function guardarSeguimiento(id: string, cambios: { estado?: string; nota?: string }): Promise<boolean> {
  if (!(await haySesion())) return false;
  if (typeof id !== "string" || !UUID.test(id) || !cambios || typeof cambios !== "object") return false;
  const validos: { estado?: Estado; nota?: string } = {};
  if (esEstado(cambios.estado)) validos.estado = cambios.estado;
  if (typeof cambios.nota === "string") validos.nota = cambios.nota.trim().slice(0, LARGO_NOTA_EQUIPO);
  if (Object.keys(validos).length === 0) return false;
  const guardado = await actualizarFicha(id, validos);
  // Brings the list again, with what the rest of the team changed in the meantime.
  if (guardado) refresh();
  return guardado;
}
