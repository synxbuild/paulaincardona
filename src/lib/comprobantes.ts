import "server-only";

import { del, get, put } from "@vercel/blob";
import { RUTA_COMPROBANTE, TIPOS, type Extension } from "@/components/equipo/ingreso";

/**
 * The receipts of the payments loaded by hand in /equipo/ingresos, in the same private Blob store as the
 * roadmaps (see lib/aplicaciones.ts for the credentials). The file is named after the id of its form, so
 * sending the same form twice writes the same file. Nothing here throws.
 */

const ESPERA_MS = 8000;

export function hayAlmacen() {
  return Boolean(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);
}

export const rutaDe = (id: string, extension: Extension) => `comprobantes/${id}.${extension}`;

/** True if it was saved. */
export async function guardarComprobante(ruta: string, bytes: Buffer, extension: Extension): Promise<boolean> {
  if (!hayAlmacen()) {
    console.error("COMPROBANTE_SIN_ALMACEN: faltan las credenciales del Blob");
    return false;
  }
  try {
    await put(ruta, bytes, { access: "private", contentType: TIPOS[extension], allowOverwrite: true, abortSignal: AbortSignal.timeout(ESPERA_MS) });
    return true;
  } catch (error) {
    console.error(`COMPROBANTE_ERROR ${ruta} ${error instanceof Error ? error.name : "desconocido"}`);
    return false;
  }
}

/** A file whose payment was not saved. If it cannot be deleted, the log says which one is left. */
export async function borrarComprobante(ruta: string): Promise<void> {
  try {
    await del(ruta, { abortSignal: AbortSignal.timeout(ESPERA_MS) });
  } catch (error) {
    console.error(`COMPROBANTE_HUERFANO ${ruta} ${error instanceof Error ? error.name : "desconocido"}`);
  }
}

/** The file, ready to stream. «ausente»: it is not there; «fallo»: the store did not answer. */
export async function abrirComprobante(ruta: string): Promise<ReadableStream<Uint8Array> | "ausente" | "fallo"> {
  // The path comes from the database, but it is checked anyway: it is the only thing between this and the whole store.
  if (!RUTA_COMPROBANTE.test(ruta) || !hayAlmacen()) return "fallo";
  try {
    const archivo = await get(ruta, { access: "private", abortSignal: AbortSignal.timeout(ESPERA_MS) });
    if (!archivo) return "ausente";
    return archivo.statusCode === 200 ? archivo.stream : "fallo";
  } catch (error) {
    console.error(`COMPROBANTE_ERROR ${ruta} ${error instanceof Error ? error.name : "desconocido"}`);
    return "fallo";
  }
}
