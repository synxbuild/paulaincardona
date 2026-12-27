import "server-only";

import { createCipheriv, createDecipheriv, createHash, createHmac } from "node:crypto";

/**
 * Personal hypnosis link (/h/<token>). The token only says who she is (the student key) and what it is for,
 * encrypted and authenticated. It uses ROADMAP_SECRET but its own derived key, so a roadmap token never
 * opens a hypnosis page and the other way round. The same key always gives the same link.
 */

/** «equipo»: proof that this device opened the page from the panel. It is never part of a link. */
export type Uso = "alumna" | "equipo";

export const COOKIE_HIPNOSIS = "hipnosis";
export const COOKIE_HIPNOSIS_EQUIPO = "hipnosis_equipo";

const ALGORITMO = "aes-256-gcm";
const LARGO_IV = 12;
const LARGO_SELLO = 16;
const LARGO_MAXIMO = 600;

function claveSecreta(): Buffer | null {
  const secreto = process.env.ROADMAP_SECRET;
  return secreto ? createHash("sha256").update(`hipnosis:${secreto}`).digest() : null;
}

/** Null when ROADMAP_SECRET is missing. */
export function crearTokenHipnosis(alumna: string, uso: Uso = "alumna"): string | null {
  const k = claveSecreta();
  if (!k) {
    console.error("HIPNOSIS_SIN_CONFIGURAR: falta ROADMAP_SECRET, no se generó el link");
    return null;
  }
  const texto = JSON.stringify([uso, alumna]);
  // The IV comes from the content: it only repeats when the content is the same, and then so is the token.
  const iv = createHmac("sha256", k).update(texto).digest().subarray(0, LARGO_IV);
  const cifrador = createCipheriv(ALGORITMO, k, iv);
  const cifrado = Buffer.concat([cifrador.update(texto, "utf8"), cifrador.final()]);
  return Buffer.concat([iv, cifrador.getAuthTag(), cifrado]).toString("base64url");
}

/** The student key, or null if the token is missing, altered, or made for something else. */
export function leerTokenHipnosis(token: string | undefined, uso: Uso = "alumna"): string | null {
  const k = claveSecreta();
  if (!k || !token || token.length > LARGO_MAXIMO) return null;
  try {
    const bytes = Buffer.from(token, "base64url");
    const descifrador = createDecipheriv(ALGORITMO, k, bytes.subarray(0, LARGO_IV), { authTagLength: LARGO_SELLO });
    descifrador.setAuthTag(bytes.subarray(LARGO_IV, LARGO_IV + LARGO_SELLO));
    const texto = Buffer.concat([descifrador.update(bytes.subarray(LARGO_IV + LARGO_SELLO)), descifrador.final()]);
    const [para, alumna] = JSON.parse(texto.toString("utf8")) as [unknown, unknown];
    return para === uso && typeof alumna === "string" && alumna ? alumna : null;
  } catch {
    return null;
  }
}
