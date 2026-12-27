import "server-only";

import { createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { COOKIE_HIPNOSIS, COOKIE_HIPNOSIS_EQUIPO, leerTokenHipnosis } from "./hipnosis-token";

/** Who is on /hipnosis: the key of her link, and whether the team opened it from the panel. */
export async function quienEscucha(): Promise<{ clave: string; equipo: boolean } | null> {
  const jar = await cookies();
  const clave = leerTokenHipnosis(jar.get(COOKIE_HIPNOSIS)?.value);
  if (!clave) return null;
  const equipo = leerTokenHipnosis(jar.get(COOKIE_HIPNOSIS_EQUIPO)?.value, "equipo") === clave;
  return { clave, equipo };
}

/** A short mark of a student that says nothing about her: for the draft in her browser and for the audio folder. */
export const marcaDe = (clave: string) =>
  // Keyed: the mark goes in URLs, and nobody can test a mail against it.
  createHmac("sha256", `marca:${process.env.ROADMAP_SECRET ?? ""}`).update(clave).digest("hex").slice(0, 24);
