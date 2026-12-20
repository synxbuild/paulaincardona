import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Whop sales (the three tickets of the launch). The product the person paid for says her tier, and the
 * tier says which MailerLite group she joins: that group's automation sends her purchase mail.
 */

export type Nivel = "247" | "777" | "1997";

/** By product and not by price: a new price in Whop (the USD 530 upgrade, a discount) needs no change here. */
const NIVEL_POR_PRODUCTO: Record<string, Nivel> = {
  prod_O5gvg0WNfSPKN: "247",
  // The same three months in three monthly payments: Whop sends one sale per payment, each with its own amount.
  prod_TrnGvUwkFSOB6: "247",
  prod_2rSmdXMJqkFxW: "777",
  prod_AmTGOrOH5RlVd: "1997",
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

export type Compra = { pago: string; email: string; nivel: Nivel | null; monto: number | null };

/**
 * The payment inside a `payment.succeeded` event. Older API versions nest the product and the email, and
 * send the total as a number instead of { amount, currency }. Only amounts in dollars are kept.
 */
export function leerCompra(datos: unknown): Compra {
  const pago = (datos ?? {}) as {
    id?: string;
    customer_email?: string | null;
    user?: { email?: string | null } | null;
    line_items?: { product_id?: string | null }[] | null;
    product?: { id?: string } | null;
    total?: number | { amount?: string; currency?: string } | null;
    currency?: string | null;
  };
  const productos = [...(pago.line_items ?? []).map((item) => item.product_id), pago.product?.id];
  const nivel = productos.map((id) => (id ? NIVEL_POR_PRODUCTO[id] : undefined)).find(Boolean) ?? null;
  const { total } = pago;
  const [cantidad, moneda] = typeof total === "object" ? [total?.amount, total?.currency] : [total, pago.currency];
  const monto = moneda?.toLowerCase() === "usd" && Number(cantidad) > 0 ? Number(cantidad) : null;
  return { pago: pago.id ?? "", email: (pago.customer_email ?? pago.user?.email ?? "").trim().toLowerCase(), nivel, monto };
}
