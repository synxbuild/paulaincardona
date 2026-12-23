"use server";

import { refresh } from "next/cache";
import { leerSuscriptor, reenviarRoadmap, type Suscriptor } from "@/lib/mailerlite";
import { anotarEnvio, leerContactoRoadmap } from "@/lib/panel";
import { haySesion } from "@/lib/panel-sesion";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** «no-esta»: MailerLite no conoce ese mail. «error»: no se pudo preguntar. */
export type EstadoMailerLite = { estado: "ok"; suscriptor: Suscriptor } | { estado: "no-esta" } | { estado: "error"; motivo: string };

/** What MailerLite knows right now of the person who asked for a roadmap. Read when the detail opens; the key never leaves the server. */
export async function leerMailerLite(id: string): Promise<EstadoMailerLite> {
  if (!(await haySesion()) || typeof id !== "string" || !UUID.test(id)) return { estado: "error", motivo: "sin sesión" };
  const contacto = await leerContactoRoadmap(id);
  if (!contacto) return { estado: "error", motivo: "no se pudo leer el pedido" };
  try {
    const suscriptor = await leerSuscriptor(contacto.email);
    return suscriptor ? { estado: "ok", suscriptor } : { estado: "no-esta" };
  } catch (error) {
    const motivo = error instanceof Error && /^(sin configurar|error \d{3})$/.test(error.message) ? error.message : "no contestó";
    console.error(`ROADMAP_MAILERLITE_FALLO ${motivo}`);
    return { estado: "error", motivo };
  }
}

/** Sends her roadmap link again and leaves it in her history. «sin link»: there is nothing to send. */
export async function reenviarDesdePanel(id: string): Promise<{ ok: true } | { ok: false; motivo: string }> {
  if (!(await haySesion()) || typeof id !== "string" || !UUID.test(id)) return { ok: false, motivo: "sin sesión" };
  const contacto = await leerContactoRoadmap(id);
  if (!contacto) return { ok: false, motivo: "no se pudo leer el pedido" };
  if (!contacto.roadmap_url) return { ok: false, motivo: "sin link" };
  const resultado = await reenviarRoadmap(contacto.email);
  await anotarEnvio(id, "reenvio", resultado, "equipo");
  refresh();
  return resultado;
}
