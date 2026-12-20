import { PAGO_MANUAL, RUTA_COMPROBANTE, TIPOS, type Extension } from "@/components/equipo/ingreso";
import { abrirComprobante } from "@/lib/comprobantes";
import { leerRutaComprobante } from "@/lib/panel";
import { haySesion } from "@/lib/panel-sesion";

const texto = (mensaje: string, status: number) => new Response(mensaje, { status, headers: { "Cache-Control": "private, no-store" } });

/**
 * Opens the receipt of a payment loaded by hand. The address only says which payment: where the file is comes from the
 * database, and what it is comes from its extension, which the server decided by looking at its bytes when it was saved.
 */
export async function GET(_peticion: Request, contexto: RouteContext<"/equipo/ingresos/comprobante/[pago]">): Promise<Response> {
  if (!(await haySesion())) return texto("Entrá al panel para ver el comprobante.", 401);
  const { pago } = await contexto.params;
  if (!PAGO_MANUAL.test(pago)) return texto("No hay comprobante.", 404);
  const ruta = await leerRutaComprobante(pago);
  if (!ruta || !RUTA_COMPROBANTE.test(ruta)) return texto("Este pago no tiene comprobante.", 404);
  const archivo = await abrirComprobante(ruta);
  if (archivo === "ausente") return texto("El archivo no está.", 404);
  if (archivo === "fallo") return texto("No se pudo abrir el comprobante. Probá de nuevo.", 502);
  const extension = ruta.split(".").pop() as Extension;
  return new Response(archivo, {
    headers: {
      "Content-Type": TIPOS[extension],
      "Content-Disposition": `inline; filename="comprobante.${extension}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
