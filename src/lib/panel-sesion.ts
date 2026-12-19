import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Session of the team panel (/equipo): one shared password and a signed cookie. The signature uses the
 * password itself, so changing it in Vercel closes every open session. Everyone comes in the same way and
 * sees the same.
 *
 * Env var (Vercel): PANEL_CLAVE, at least 12 characters. With a shorter one the panel stays closed: it
 * holds personal answers and the address is public.
 */

const COOKIE = "equipo";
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
export async function abrirSesion(intento: string): Promise<boolean> {
  const clave = clavePanel();
  if (!clave || !iguales(intento.trim(), clave)) return false;
  const vence = String(Date.now() + DURACION_S * 1000);
  (await cookies()).set(COOKIE, `${vence}.${firmar(vence, clave)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/equipo",
    maxAge: DURACION_S,
  });
  return true;
}

export async function cerrarSesion(): Promise<void> {
  (await cookies()).delete({ name: COOKIE, path: "/equipo" });
}

/**
 * Is there an open session? Checked on every page and again in every action: an action can be called
 * without opening the page.
 */
export async function haySesion(): Promise<boolean> {
  const valor = (await cookies()).get(COOKIE)?.value;
  const clave = clavePanel();
  if (!clave || !valor) return false;
  const [vence = "", firma = ""] = valor.split(".");
  return iguales(firma, firmar(vence, clave)) && Number(vence) > Date.now();
}
