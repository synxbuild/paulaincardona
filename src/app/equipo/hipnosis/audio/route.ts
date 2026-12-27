import { leerFilas } from "@/lib/hipnosis";
import { respuestaDeTexto, servirAudio } from "@/lib/hipnosis-audio";
import { marcaDe } from "@/lib/hipnosis-sesion";
import { haySesion } from "@/lib/panel-sesion";

/** The preview of an audio in the panel: with the team session, sent or not. Nothing is noted. */
export async function GET(peticion: Request): Promise<Response> {
  if (!(await haySesion())) return respuestaDeTexto("Entrá al panel para escuchar el audio.", 401);
  // An opaque id: her mail never goes in a URL.
  const id = new URL(peticion.url).searchParams.get("alumna");
  const filas = await leerFilas();
  if (!filas.ok) return respuestaDeTexto("No se pudo abrir el audio. Probá de nuevo.", 502);
  const fila = filas.datos.find((f) => marcaDe(f.clave) === id);
  if (!fila?.audio_ruta) return respuestaDeTexto("No está el audio.", 404);
  return servirAudio(peticion, fila.audio_ruta);
}
