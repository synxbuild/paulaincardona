import "server-only";

import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import type { Camino } from "@/components/aplicar/preguntas";
import { claveValida } from "./aplicaciones";
import type { Trato } from "./trato";

/**
 * Personal roadmap link (/r/<token>). The token carries everything the roadmap needs, so there is no
 * database. It is encrypted, not just signed: it includes the internal sales path («camino»), which
 * the person must never be able to read.
 *
 * Env var (Vercel): ROADMAP_SECRET, any long random text. Changing it breaks every link already sent.
 */

export type DatosRoadmap = {
  nombre: string;
  perfil: string;
  camino: Camino;
  codigo: string;
  /** Key of the saved answers (lib/aplicaciones.ts), so the roadmap can quote them. */
  clave?: string;
  /** How the roadmap speaks to the person. Links made before this existed are feminine. */
  trato?: Trato;
};

const CAMINOS: readonly Camino[] = ["whatsapp", "llamada", "alto-ticket"];

export const COOKIE_ROADMAP = "roadmap";
/** The roadmap on this device was opened from the team panel: what happens there is not hers. */
export const COOKIE_ROADMAP_EQUIPO = "roadmap_equipo";

const ALGORITMO = "aes-256-gcm";
const LARGO_IV = 12;
const LARGO_SELLO = 16;

function clave(): Buffer | null {
  const secreto = process.env.ROADMAP_SECRET;
  return secreto ? createHash("sha256").update(secreto).digest() : null;
}

/** Null when ROADMAP_SECRET is missing. */
export function crearToken(datos: DatosRoadmap): string | null {
  const k = clave();
  if (!k) {
    console.error("ROADMAP_SIN_CONFIGURAR: falta ROADMAP_SECRET, no se generó el link");
    return null;
  }
  const iv = randomBytes(LARGO_IV);
  const cifrador = createCipheriv(ALGORITMO, k, iv);
  const compacto = JSON.stringify([datos.nombre, datos.perfil, datos.camino, datos.codigo, datos.clave, datos.trato]);
  const texto = Buffer.concat([cifrador.update(compacto, "utf8"), cifrador.final()]);
  return Buffer.concat([iv, cifrador.getAuthTag(), texto]).toString("base64url");
}

/** Null when the token is missing, altered or made with another secret. */
export function leerToken(token: string | undefined): DatosRoadmap | null {
  const k = clave();
  if (!k || !token) return null;
  try {
    const bytes = Buffer.from(token, "base64url");
    const descifrador = createDecipheriv(ALGORITMO, k, bytes.subarray(0, LARGO_IV), { authTagLength: LARGO_SELLO });
    descifrador.setAuthTag(bytes.subarray(LARGO_IV, LARGO_IV + LARGO_SELLO));
    const texto = Buffer.concat([descifrador.update(bytes.subarray(LARGO_IV + LARGO_SELLO)), descifrador.final()]);
    const [nombre, perfil, camino, codigo, clave, trato] = JSON.parse(texto.toString("utf8")) as [string, string, string, string, unknown, unknown];
    // Links made before the paths changed carry an old one: they fall back to WhatsApp.
    const vigente = CAMINOS.find((c) => c === camino) ?? "whatsapp";
    // Older links carried other data in that slot: only a real key is kept.
    return { nombre, perfil, camino: vigente, codigo, clave: claveValida(clave) ? clave : undefined, trato: trato === "m" ? "m" : "f" };
  } catch {
    return null;
  }
}
