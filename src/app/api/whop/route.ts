import { after } from "next/server";
import { nivelDeReserva } from "@/components/equipo/contenido";
import { sumarAlGrupo } from "@/lib/mailerlite";
import { guardarCompra } from "@/lib/panel";
import { firmaValida, grupoDeCompra, leerCompra } from "@/lib/whop";

/** Whop gives up at 5 seconds. */
const ESPERA_MS = 4000;

/**
 * Whop webhook, event `payment.succeeded`: adds the buyer to the MailerLite group of her tier, and the
 * group's automation sends the purchase mail. The sale also goes to the team panel (/equipo), next to the
 * application of whoever bought. A reservation goes to the panel, and also gets a mail if MAILERLITE_GROUP_ID_COMPRA_RESERVA
 * is set; without it, it only goes to the panel. Setup: docs/whop-compras.md.
 *
 * Env vars (Vercel): WHOP_WEBHOOK_SECRET and MAILERLITE_GROUP_ID_COMPRA_247, _777 and _1997 (and, optional, _RESERVA).
 *
 * Any answer other than 2xx makes Whop retry for about 3 days, so a passing failure never loses a mail.
 * Receiving the same sale twice is harmless: she is already in the group. The logs carry the payment id,
 * never the buyer's details.
 */
export async function POST(request: Request): Promise<Response> {
  const secreto = process.env.WHOP_WEBHOOK_SECRET;
  if (!secreto) {
    console.error("COMPRA_SIN_CONFIGURAR falta WHOP_WEBHOOK_SECRET");
    return new Response("Not configured", { status: 503 });
  }

  // The signature covers the raw body: it is read as text, before any parsing.
  const cuerpo = await request.text();
  if (!firmaValida(request.headers, cuerpo, secreto)) return new Response("Invalid signature", { status: 401 });

  let evento: { type?: string; data?: unknown };
  try {
    evento = JSON.parse(cuerpo);
  } catch {
    return new Response("Invalid body", { status: 400 });
  }
  if (evento.type !== "payment.succeeded") return new Response("Ignored");

  const { pago, email, nivel, reserva, monto } = leerCompra(evento.data);
  const comprado = nivel ?? (reserva && nivelDeReserva(reserva));
  if (!comprado || !email) {
    console.error(`COMPRA_SIN_MAIL ${pago} ${comprado ? "sin email" : "producto desconocido"}`);
    return new Response("Ignored");
  }

  // After answering: the panel never delays the mail, and a retry from Whop does not count the sale twice.
  after(() => guardarCompra({ pago, email, nivel: comprado, monto }));
  const grupoId = grupoDeCompra(nivel ?? "reserva");
  if (!nivel && !grupoId) {
    console.info(`RESERVA_OK ${pago}`);
    return new Response("OK");
  }

  // Without name or phone: whoever applied already has hers in MailerLite.
  const alta = await sumarAlGrupo({ nombre: "", email, telefono: "" }, grupoId, {}, ESPERA_MS);
  if (alta.ok) {
    console.info(`COMPRA_OK ${pago} ${nivel ?? "reserva"}`);
    return new Response("OK");
  }

  console.error(`COMPRA_SIN_MAIL ${pago} ${nivel ?? "reserva"} ${alta.motivo} ${alta.detalle?.slice(0, 3) ?? ""}`);
  // 422: MailerLite will never take this address (she unsubscribed, or it bounced). Retrying does not help.
  return alta.detalle?.startsWith("422") ? new Response("Ignored") : new Response("Retry", { status: 502 });
}
