import "server-only";

import { esTicket, leerReserva } from "@/components/equipo/contenido";
import type { Entrega, EstadoPaso } from "@/components/equipo/ingreso";
import { sumarAlGrupo } from "@/lib/mailerlite";
import { leerCompraCruda, marcarCompra } from "@/lib/panel";
import { darAcceso } from "@/lib/tiendup";
import { grupoDeCompra } from "@/lib/whop";

/**
 * What a Whop sale does by itself and a payment loaded by hand has to do: the purchase mail (MailerLite) and the
 * access (Tiendup). Each step is noted on the payment when it works, so running this again only does what is
 * missing and never sends the same mail twice. Nothing here throws.
 */
export async function entregar(pago: string): Promise<Entrega | null> {
  const compra = await leerCompraCruda(pago);
  if (!compra || compra.anulada) return null;
  const nombre = compra.nombre ?? "";
  const clave = leerReserva(compra.nivel) ? "reserva" : esTicket(compra.nivel) ? compra.nivel : null;

  const mandarMail = async (): Promise<EstadoPaso> => {
    if (compra.mail_en) return "hecho";
    if (!clave) return "fallo";
    const alta = await sumarAlGrupo({ nombre, email: compra.email, telefono: compra.telefono ?? "" }, grupoDeCompra(clave));
    if (alta.ok) return "hecho";
    if (alta.motivo !== "sin-configurar") console.error(`INGRESO_SIN_MAIL ${pago} ${alta.detalle?.slice(0, 3) ?? ""}`);
    return alta.motivo === "sin-configurar" ? "sin-configurar" : "fallo";
  };
  const darElAcceso = async (): Promise<EstadoPaso> => {
    if (compra.acceso_en) return "hecho";
    const resultado = await darAcceso(compra.email, nombre);
    return resultado === "ok" ? "hecho" : resultado === "sin-configurar" ? "sin-configurar" : "fallo";
  };

  const [mail, acceso] = await Promise.all([mandarMail(), darElAcceso()]);
  const ahora = new Date().toISOString();
  const nuevos = { ...(mail === "hecho" && !compra.mail_en ? { mail_en: ahora } : {}), ...(acceso === "hecho" && !compra.acceso_en ? { acceso_en: ahora } : {}) };
  // If this fails the mail already left: the log says it, so nobody repeats it by hand.
  if (Object.keys(nuevos).length > 0 && !(await marcarCompra([pago], nuevos))) console.error(`INGRESO_SIN_ANOTAR ${pago} ${Object.keys(nuevos).join(",")}`);
  return { mail, acceso };
}
