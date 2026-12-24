import { LIMITE_ARCHIVO, UUID, aCompra, extensionDe, queCambia, validarIngreso, type RespuestaIngreso } from "@/components/equipo/ingreso";
import { entregar } from "@/lib/entrega";
import { borrarComprobante, guardarComprobante, hayAlmacen, rutaDe } from "@/lib/comprobantes";
import { escribirDia, diaDe } from "@/components/equipo/vencimientos";
import { corregirCompra, existeCompra, guardarCompra, hoy, leerCompraCruda, pagoParecido } from "@/lib/panel";
import { haySesion } from "@/lib/panel-sesion";

const responder = (cuerpo: RespuestaIngreso, status = 200) => Response.json(cuerpo, { status, headers: { "Cache-Control": "no-store" } });
const falla = (error: string, status: number) => responder({ ok: false, error }, status);

/** The cookie is SameSite=lax, and on top of that only a request that comes from this same site is accepted. */
function mismoOrigen(request: Request): boolean {
  if (request.headers.get("sec-fetch-site") && request.headers.get("sec-fetch-site") !== "same-origin") return false;
  const origen = request.headers.get("origin");
  const sitios = [request.headers.get("x-forwarded-host"), request.headers.get("host")];
  try {
    return origen !== null && sitios.includes(new URL(origen).host);
  } catch {
    return false;
  }
}

/**
 * Saves a payment loaded by hand, with its receipt if it comes with one. It is a route and not a server action
 * because of the size: a photo does not fit in an action (1 MB). Every field is checked again here.
 * The receipt goes up first, under the id of the form; if the payment is not saved afterwards, it is deleted again.
 * «editar»: it corrects the payment with that id instead of adding one.
 */
export async function POST(request: Request): Promise<Response> {
  if (!(await haySesion())) return falla("Se cerró la sesión. Entrá de nuevo al panel.", 401);
  if (!mismoOrigen(request)) return falla("No se pudo comprobar de dónde viene el pedido. Recargá la página.", 403);
  // The browser shrinks photos: anything this big is not a receipt.
  if (Number(request.headers.get("content-length")) > LIMITE_ARCHIVO + 100_000) return falla("El archivo pesa demasiado. El máximo es 4 MB.", 413);

  let datos: FormData;
  try {
    datos = await request.formData();
  } catch {
    return falla("No se pudo leer el formulario. Probá de nuevo.", 400);
  }
  const ingreso = validarIngreso((nombre) => datos.get(nombre), hoy());
  if ("error" in ingreso) return falla(ingreso.error, 400);

  const archivo = datos.get("comprobante");
  const adjunto = archivo instanceof File && archivo.size > 0 ? archivo : null;
  if (archivo !== null && typeof archivo === "string" && archivo !== "") return falla("El comprobante no es un archivo.", 400);
  if (adjunto && adjunto.size > LIMITE_ARCHIVO) return falla("El archivo pesa demasiado. El máximo es 4 MB.", 413);
  const bytes = adjunto ? Buffer.from(await adjunto.arrayBuffer()) : null;
  // By its first bytes: neither the name nor the type that the browser declares say what it is.
  const extension = bytes && extensionDe(bytes);
  if (bytes && !extension) return falla("Ese archivo no sirve. Mandá un PDF, o una foto o captura en JPG, PNG o WEBP.", 415);

  const compra = aCompra(ingreso);
  const editar = datos.get("editar") === "1";
  const antes = editar ? await leerCompraCruda(compra.pago) : null;
  if (editar && (!antes || antes.anulada)) return falla("No se pudo leer ese ingreso, o alguien ya lo anuló. Recargá la página.", 409);
  const yaEsta = editar ? false : await existeCompra(compra.pago);
  if (yaEsta === null) return falla("No se pudo comprobar el pago. Probá de nuevo en unos segundos.", 502);
  const cambia = antes && queCambia(antes, compra);

  // Two people can load the same transfer: that would double the money, so the closer has to say it is another one.
  const preguntar = datos.get("confirmado") !== "1" && !yaEsta && (!cambia || cambia.mail || cambia.ticket || cambia.monto);
  const parecido = preguntar ? await pagoParecido(compra) : null;
  if (parecido) return responder({ ok: false, repetido: true, error: `Ya hay un pago igual de esta persona, del ${escribirDia(diaDe(parecido))}. Si es otro pago, tocá «Guardar igual».` }, 409);

  // A retry of something already saved: the receipt is already there, only the lead may be missing.
  // A correction writes another file, so the one it replaces is still there if something fails.
  const subir = bytes && extension && !yaEsta ? { bytes, ruta: rutaDe(antes ? crypto.randomUUID() : ingreso.id, extension), extension } : null;
  if (subir && !(hayAlmacen() && (await guardarComprobante(subir.ruta, subir.bytes, subir.extension)))) {
    return falla("No se pudo subir el comprobante. Probá de nuevo, y si sigue así guardá el ingreso sin archivo.", 502);
  }

  if (antes && cambia) {
    // The same day keeps its time, so the order of the list does not change.
    const dia = ingreso.fecha ? diaDe(ingreso.fecha) : hoy();
    const fecha = dia === diaDe(antes.fecha) ? antes.fecha : (ingreso.fecha ?? new Date().toISOString());
    const nueva = { ...compra, fecha, cargada_por: ingreso.closer, ...(subir ? { comprobante: subir.ruta } : {}) };
    let resultado = await corregirCompra(antes, nueva);
    const sinTelefono = resultado === "sin-migrar";
    if (sinTelefono) resultado = await corregirCompra(antes, { ...nueva, telefono: undefined });
    if (resultado === "fallo" || resultado === "sin-migrar") {
      // Only if it is certain that the payment does not point to it.
      const ahora = subir && (await leerCompraCruda(compra.pago));
      if (subir && ahora && ahora.comprobante !== subir.ruta) await borrarComprobante(subir.ruta);
      else if (subir) console.error(`COMPROBANTE_SIN_VERIFICAR ${subir.ruta}`);
      return falla("No se guardó el cambio. Probá de nuevo en unos segundos.", 502);
    }
    if (subir && antes.comprobante) await borrarComprobante(antes.comprobante);
    // Only what that change asks for: correcting an amount never sends a mail.
    const entrega = cambia.mail || cambia.ticket ? await entregar(compra.pago) : null;
    if (resultado === "sin-cerrar") return falla("El cambio quedó guardado, pero no se pudo actualizar la ficha del lead. Revisá ahí el monto y el estado.", 502);
    return responder({ ok: true, lead: null, entrega, sinTelefono });
  }

  const todo = { ...compra, comprobante: subir?.ruta ?? null, cargada_por: ingreso.closer };
  // The lead whose sheet the payment came from, if the form says so: the person may have paid with another mail.
  const deLaFicha = datos.get("lead");
  const leadId = typeof deLaFicha === "string" && UUID.test(deLaFicha) ? deLaFicha : undefined;
  let { resultado, lead } = await guardarCompra(todo, true, leadId);
  // «telefono» came in a later migration than the rest: until it is run, the payment is saved without it.
  const sinTelefono = resultado === "sin-migrar";
  if (sinTelefono) ({ resultado, lead } = await guardarCompra({ ...todo, telefono: undefined }, true, leadId));
  // Saved: now the mail and the access, together. The closer gets the real result of each.
  if (resultado === "guardada") return responder({ ok: true, lead, entrega: await entregar(compra.pago), sinTelefono });
  // Not saved: the file must not stay behind, unless a first attempt of the same form did save the payment.
  if (subir) {
    const quedo = await existeCompra(compra.pago);
    if (quedo === false) await borrarComprobante(subir.ruta);
    else if (quedo === null) console.error(`COMPROBANTE_SIN_VERIFICAR ${subir.ruta}`);
  }
  if (resultado === "sin-cerrar") return falla("El pago quedó guardado, pero no se pudo actualizar el lead. Tocá «Guardar» otra vez.", 502);
  if (resultado === "sin-migrar") return falla("Todavía no se puede guardar: falta actualizar la base de datos. Avisale a quien administra el panel.", 503);
  return falla("No se guardó. Probá de nuevo en unos segundos.", 502);
}
