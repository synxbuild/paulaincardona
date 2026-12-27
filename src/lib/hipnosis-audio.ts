import "server-only";

import { del, get, head } from "@vercel/blob";
import { PESO_MAXIMO_AUDIO, RUTA_AUDIO } from "@/components/equipo/hipnosis";

/**
 * The audio of each hypnosis, in the private Blob store (same credentials as lib/aplicaciones.ts). The browser
 * never gets a Blob address: it is streamed from here, honouring Range requests, which Safari on the iPhone needs
 * to play and to seek.
 */

const ESPERA_MS = 8000;
const TIPO = "audio/mpeg";

const CABECERAS = {
  "Content-Type": TIPO,
  "Accept-Ranges": "bytes",
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};

export const respuestaDeTexto = (mensaje: string, status: number) =>
  new Response(mensaje, { status, headers: { "Cache-Control": "private, no-store" } });

/** «hipnosis-maria-jose.mp3». */
export function nombreDeArchivo(nombre: string): string {
  const limpio = nombre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `hipnosis-${limpio || "personalizada"}.mp3`;
}

/** The first and last byte asked, inside a file of that size. Null: it starts past the end. */
function tramo(rango: RegExpExecArray, total: number): [number, number] | null {
  const [, desde, hasta] = rango;
  const inicio = desde ? Number(desde) : Math.max(0, total - Number(hasta));
  const fin = desde && hasta ? Math.min(Number(hasta), total - 1) : total - 1;
  return inicio <= fin && inicio < total ? [inicio, fin] : null;
}

/** Keeps only the asked bytes of a whole file, for when the store does not cut it itself. */
function recortar(origen: ReadableStream<Uint8Array>, inicio: number, fin: number): ReadableStream<Uint8Array> {
  const lector = origen.getReader();
  let posicion = 0;
  return new ReadableStream<Uint8Array>({
    async pull(salida) {
      for (;;) {
        const { done, value } = await lector.read();
        if (done) return salida.close();
        const desde = posicion;
        posicion += value.byteLength;
        if (posicion <= inicio) continue;
        salida.enqueue(value.subarray(Math.max(0, inicio - desde), Math.min(value.byteLength, fin + 1 - desde)));
        if (posicion > fin) {
          salida.close();
          await lector.cancel();
        }
        return;
      }
    },
    cancel: (motivo) => lector.cancel(motivo),
  });
}

/** The audio, whole (200) or the asked part (206). «descarga»: the file name, to save it instead of playing it. */
export async function servirAudio(peticion: Request, ruta: string, descarga?: string): Promise<Response> {
  // The path comes from the database, but it is checked anyway: it is the only thing between this and the whole store.
  if (!RUTA_AUDIO.test(ruta)) return respuestaDeTexto("No está el audio.", 404);
  // One range only; anything else is answered with the whole file, as HTTP allows.
  const pedido = /^bytes=(\d*)-(\d*)$/.exec(peticion.headers.get("range")?.trim() ?? "");
  const rango = pedido && (pedido[1] || pedido[2]) ? pedido : null;
  const cabeceras = new Headers(CABECERAS);
  if (descarga) cabeceras.set("Content-Disposition", `attachment; filename="${descarga}"`);

  try {
    // No timeout: a slow phone downloads for a while. It stops if she closes the page.
    const archivo = await get(ruta, { access: "private", abortSignal: peticion.signal, ...(rango ? { headers: { Range: rango[0] } } : {}) });
    if (!archivo) return respuestaDeTexto("No está el audio.", 404);
    if (archivo.statusCode !== 200) return respuestaDeTexto("No se pudo abrir el audio.", 502);
    const largo = archivo.headers.get("content-length");
    const parte = archivo.headers.get("content-range");
    if (rango && parte) {
      cabeceras.set("Content-Range", parte);
      if (largo) cabeceras.set("Content-Length", largo);
      return new Response(archivo.stream, { status: 206, headers: cabeceras });
    }
    const total = Number(largo);
    if (rango && total > 0) {
      const cuales = tramo(rango, total);
      if (!cuales) {
        await archivo.stream.cancel();
        return new Response(null, { status: 416, headers: { ...CABECERAS, "Content-Range": `bytes */${total}` } });
      }
      const [inicio, fin] = cuales;
      cabeceras.set("Content-Range", `bytes ${inicio}-${fin}/${total}`);
      cabeceras.set("Content-Length", String(fin - inicio + 1));
      return new Response(recortar(archivo.stream, inicio, fin), { status: 206, headers: cabeceras });
    }
    if (largo) cabeceras.set("Content-Length", largo);
    return new Response(archivo.stream, { headers: cabeceras });
  } catch (error) {
    if (error instanceof Error && /\b416\b/.test(error.message)) {
      const total = await head(ruta, { abortSignal: AbortSignal.timeout(ESPERA_MS) }).then((a) => a.size, () => null);
      return new Response(null, { status: 416, headers: { ...CABECERAS, "Content-Range": `bytes */${total ?? "*"}` } });
    }
    console.error(`HIPNOSIS_AUDIO_ERROR ${error instanceof Error ? error.name : "desconocido"}`);
    return respuestaDeTexto("No se pudo abrir el audio.", 502);
  }
}

/** True if the uploaded file is there and is an MP3 of an allowed size. */
export async function audioSubido(ruta: string): Promise<boolean> {
  try {
    const archivo = await head(ruta, { abortSignal: AbortSignal.timeout(ESPERA_MS) });
    return archivo.contentType === TIPO && archivo.size > 0 && archivo.size <= PESO_MAXIMO_AUDIO;
  } catch (error) {
    console.error(`HIPNOSIS_AUDIO_ERROR ${error instanceof Error ? error.name : "desconocido"}`);
    return false;
  }
}

/** A replaced audio. If it cannot be deleted, the log says which one is left. */
export async function borrarAudio(ruta: string): Promise<void> {
  try {
    await del(ruta, { abortSignal: AbortSignal.timeout(ESPERA_MS) });
  } catch (error) {
    console.error(`HIPNOSIS_AUDIO_HUERFANO ${ruta} ${error instanceof Error ? error.name : "desconocido"}`);
  }
}
