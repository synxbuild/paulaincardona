import { after } from "next/server";
import { actualizarFila } from "@/lib/hipnosis";
import { resolverFila } from "@/lib/hipnosis-alumnas";
import { nombreDeArchivo, respuestaDeTexto, servirAudio } from "@/lib/hipnosis-audio";
import { quienEscucha } from "@/lib/hipnosis-sesion";

/**
 * Her own audio, only with the cookie of her link and once the team marked it as sent (the team can hear it
 * before). «?descargar=1» saves it as a file and notes her first download. The first play is noted by the player.
 */
export async function GET(peticion: Request): Promise<Response> {
  const quien = await quienEscucha();
  if (!quien) return respuestaDeTexto("Entrá con tu link personal para escuchar el audio.", 401);
  // Only her row: Safari asks for the file in many pieces.
  const suya = await resolverFila(quien.clave);
  if (!suya.ok) return respuestaDeTexto("No se pudo abrir el audio. Probá de nuevo.", 502);
  const { fila } = suya.datos;
  if (fila?.bloqueada && !quien.equipo) return respuestaDeTexto("Este link ya no está disponible.", 403);
  if (!fila?.audio_ruta || (!fila.enviada_en && !quien.equipo)) return respuestaDeTexto("Tu audio todavía no está listo.", 404);

  const descargar = new URL(peticion.url).searchParams.has("descargar");
  const respuesta = await servirAudio(peticion, fila.audio_ruta, descargar ? nombreDeArchivo(fila.respuestas?.nombre || fila.nombre) : undefined);
  if (descargar && !quien.equipo && respuesta.ok && !fila.descargada_en) {
    after(() => actualizarFila(fila.clave, { descargada_en: new Date().toISOString() }, "&descargada_en=is.null"));
  }
  return respuesta;
}
