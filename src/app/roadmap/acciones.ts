"use server";

import { after } from "next/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DIAS, LARGO_NOTA, MOMENTOS, idNota } from "@/components/roadmap/diario";
import { guardarEnDiario, type Diario } from "@/lib/aplicaciones";
import { reenviarRoadmap } from "@/lib/mailerlite";
import { anotarDelRoadmap, anotarReenvioDeEmail, hoy } from "@/lib/panel";
import { COOKIE_ROADMAP, COOKIE_ROADMAP_EQUIPO, leerToken } from "@/lib/roadmap-token";

export type EstadoAcceso = { error?: string; enviado?: boolean; email?: string };

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Emails the personal link again. The answer is always the same, whether the email applied or not. */
export async function pedirLink(_anterior: EstadoAcceso, datos: FormData): Promise<EstadoAcceso> {
  const email = String(datos.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  if (!EMAIL_VALIDO.test(email)) return { error: "Revisá tu email.", email };
  // After answering, so the response time does not reveal whether the email exists either.
  after(async () => anotarReenvioDeEmail(email, await reenviarRoadmap(email)));
  return { enviado: true };
}

/** «No soy …»: forgets the roadmap on this device. */
export async function salir() {
  (await cookies()).delete(COOKIE_ROADMAP);
  redirect("/roadmap");
}

/**
 * Saves the notes that changed in the daily practice (an empty one is deleted). Who they belong to
 * comes from the encrypted link on this device. «codigo» is the roadmap the page is showing: if
 * another link was opened since, they do not match and nothing is saved in the wrong diary.
 * False if they could not be saved: they stay in the browser and are sent again later.
 */
export async function guardarPractica(codigo: string, cambios: Record<string, string>): Promise<boolean> {
  const jar = await cookies();
  const datos = leerToken(jar.get(COOKIE_ROADMAP)?.value);
  if (!datos?.clave || datos.codigo !== codigo || !cambios || typeof cambios !== "object") return false;
  const validos: Diario = {};
  for (const dia of DIAS) {
    for (let momento = 0; momento < MOMENTOS; momento++) {
      const id = idNota(momento, dia);
      const texto = cambios[id];
      if (typeof texto === "string") validos[id] = texto.slice(0, LARGO_NOTA).trim();
    }
  }
  const guardado = await guardarEnDiario(datos.codigo, datos.clave, validos);
  // Supabase only knows that she wrote today, never what: the panel reads that from here (leerPractica).
  const escribio = Object.values(validos).some(Boolean);
  if (guardado && escribio && !jar.has(COOKIE_ROADMAP_EQUIPO)) after(() => anotarDelRoadmap(datos, "practica", hoy()));
  return guardado;
}
