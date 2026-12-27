import { cookies } from "next/headers";
import { claveAlumnaValida } from "@/lib/hipnosis-alumnas";
import { respuestaDeTexto } from "@/lib/hipnosis-audio";
import { COOKIE_HIPNOSIS, COOKIE_HIPNOSIS_EQUIPO, crearTokenHipnosis } from "@/lib/hipnosis-token";
import { haySesion } from "@/lib/panel-sesion";

const UN_DIA = 60 * 60 * 24;

/**
 * Opens a student's page as the team: it can be seen before it is sent and nothing counts as hers. It lives under
 * /equipo on purpose: only there the session cookie arrives, so nobody can ask for this view with her link. A form
 * post, so her key (which may carry her mail) never goes in a URL.
 */
export async function POST(peticion: Request): Promise<Response> {
  if (!(await haySesion())) return respuestaDeTexto("Entrá al panel para ver la página.", 401);
  const clave = (await peticion.formData().catch(() => null))?.get("clave");
  const alumna = claveAlumnaValida(clave) ? crearTokenHipnosis(clave) : null;
  const equipo = claveAlumnaValida(clave) ? crearTokenHipnosis(clave, "equipo") : null;
  if (!alumna || !equipo) return respuestaDeTexto("No se pudo armar el link.", 404);
  const jar = await cookies();
  const opciones = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: UN_DIA } as const;
  jar.set(COOKIE_HIPNOSIS, alumna, opciones);
  jar.set(COOKIE_HIPNOSIS_EQUIPO, equipo, opciones);
  // 303: the browser follows with a GET.
  return new Response(null, { status: 303, headers: { Location: "/hipnosis" } });
}
