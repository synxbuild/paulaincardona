import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { resolverFila } from "@/lib/hipnosis-alumnas";
import { COOKIE_HIPNOSIS, COOKIE_HIPNOSIS_EQUIPO, leerTokenHipnosis } from "@/lib/hipnosis-token";

const SEIS_MESES = 60 * 60 * 24 * 180;

/**
 * Personal hypnosis link: keeps the token in a cookie and goes to /hipnosis, so it never stays in the address bar,
 * nor in the URLs that analytics record. The team opens it through /equipo/hipnosis/abrir instead.
 */
export async function GET(_peticion: NextRequest, contexto: RouteContext<"/h/[token]">) {
  const { token } = await contexto.params;
  const jar = await cookies();
  const clave = leerTokenHipnosis(token);
  // If it cannot be read it goes through: the page and the audio check it again.
  const suya = clave ? await resolverFila(clave) : null;
  if (clave && !(suya?.ok && suya.datos.fila?.bloqueada)) {
    jar.set(COOKIE_HIPNOSIS, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SEIS_MESES,
    });
    jar.delete(COOKIE_HIPNOSIS_EQUIPO);
  } else {
    // A broken or blocked link must not show what another one left on this device.
    jar.delete(COOKIE_HIPNOSIS);
  }
  redirect("/hipnosis");
}
