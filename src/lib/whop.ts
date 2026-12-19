import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Whop sales (the three tickets of the launch). The variant the person paid for says her tier, and the
 * tier says which MailerLite group she joins: that group's automation sends her purchase mail.
 */

export type Nivel = "247" | "777" | "1997";

/** Variant ids: https://whop.com/checkout/<id>. A new price in Whop is a new id to add here. */
const NIVEL_POR_VARIANTE: Record<string, Nivel> = {
  plan_XV7RncXalHZoq: "247",
  plan_apMRMry2GXmoE: "777",
  plan_AWQMmlGTMMtBV: "1997",
};

const TOLERANCIA_S = 5 * 60;

/**
 * Whop signs `{webhook-id}.{webhook-timestamp}.{raw body}` with HMAC-SHA256, keyed by the whole `ws_…`
 * secret as text. The header may carry several signatures, separated by spaces.
 * https://docs.whop.com/developer/guides/webhooks#verify-without-an-sdk
 */
export function firmaValida(cabeceras: Headers, cuerpo: string, secreto: string, ahora = Date.now()): boolean {
  const id = cabeceras.get("webhook-id");
  const fecha = cabeceras.get("webhook-timestamp");
  const firmas = cabeceras.get("webhook-signature");
  if (!id || !fecha || !firmas) return false;
  if (!(Math.abs(ahora / 1000 - Number(fecha)) <= TOLERANCIA_S)) return false;

  const esperada = createHmac("sha256", secreto).update(`${id}.${fecha}.${cuerpo}`).digest();
  return firmas.split(" ").some((firma) => {
    if (!firma.startsWith("v1,")) return false;
    const recibida = Buffer.from(firma.slice(3), "base64");
    return recibida.length === esperada.length && timingSafeEqual(recibida, esperada);
  });
}

export type Compra = { pago: string; email: string; nivel: Nivel | null };

/** The payment inside a `payment.succeeded` event. Older API versions name the variant «plan» and nest the email. */
export function leerCompra(datos: unknown): Compra {
  const pago = (datos ?? {}) as {
    id?: string;
    customer_email?: string | null;
    user?: { email?: string | null } | null;
    line_items?: { variant_id?: string | null }[] | null;
    variant?: { id?: string } | null;
    plan?: { id?: string } | null;
  };
  const variantes = [...(pago.line_items ?? []).map((item) => item.variant_id), pago.variant?.id, pago.plan?.id];
  const nivel = variantes.map((id) => (id ? NIVEL_POR_VARIANTE[id] : undefined)).find(Boolean) ?? null;
  return { pago: pago.id ?? "", email: (pago.customer_email ?? pago.user?.email ?? "").trim().toLowerCase(), nivel };
}
