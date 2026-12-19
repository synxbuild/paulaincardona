import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { esMiembro, type Miembro } from "@/components/equipo/contenido";

/**
 * Session of the team panel (/equipo): one shared password and a signed cookie. The signature uses the
 * password itself, so changing it in Vercel closes every open session. Each person also says who they are,
 * so the history of every lead tells who did what; that name is not a protection.
 *
 * Env var (Vercel): PANEL_CLAVE, at least 12 characters. With a shorter one the panel stays closed: it
 * holds personal answers and the address is public.
 */

const COOKIE = "equipo";
const COOKIE_QUIEN = "equipo_quien";
const LARGO_MINIMO = 12;
const DURACION_S = 30 * 24 * 60 * 60;

function clavePanel(): string | null {
  const clave = process.env.PANEL_CLAVE?.trim();
  return clave && clave.length >= LARGO_MINIMO ? clave : null;
}

export function panelConfigurado(): boolean {
  return clavePanel() !== null;
}

/** Compares without revealing, by how long it takes, how much of the text was right. */
function iguales(a: string, b: string): boolean {
  const huella = (texto: string) => createHash("sha256").update(texto).digest();
  return timingSafeEqual(huella(a), huella(b));
}

function firmar(vence: string, clave: string): string {
  return createHmac("sha256", clave).update(`panel-equipo.${vence}`).digest("base64url");
}

/** Opens the session if the password is right. */
export async function abrirSesion(intento: string, quien: Miembro): Promise<boolean> {
  const clave = clavePanel();
  if (!clave || !iguales(intento.trim(), clave)) return false;
  const vence = String(Date.now() + DURACION_S * 1000);
  const opciones = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/equipo",
    maxAge: DURACION_S,
  } as const;
  const jar = await cookies();
  jar.set(COOKIE, `${vence}.${firmar(vence, clave)}`, opciones);
  jar.set(COOKIE_QUIEN, quien, opciones);
  return true;
}

export async function cerrarSesion(): Promise<void> {
  const jar = await cookies();
  jar.delete({ name: COOKIE, path: "/equipo" });
  jar.delete({ name: COOKIE_QUIEN, path: "/equipo" });
}

/**
 * Who is using the panel, or null without a session. Checked on every page and again in every action: an
 * action can be called without opening the page.
 */
export async function quienEntro(): Promise<Miembro | null> {
  const jar = await cookies();
  const valor = jar.get(COOKIE)?.value;
  const quien = jar.get(COOKIE_QUIEN)?.value;
  const clave = clavePanel();
  if (!clave || !valor || !esMiembro(quien)) return null;
  const [vence = "", firma = ""] = valor.split(".");
  return iguales(firma, firmar(vence, clave)) && Number(vence) > Date.now() ? quien : null;
}
