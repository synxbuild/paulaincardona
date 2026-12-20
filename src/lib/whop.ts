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

/** What secures a place, in pesos. Which ticket it is for is something only the closer knows: it is chosen in the panel. */
const RESERVA_POR_PRODUCTO: Record<string, number> = {
  prod_qZsTPpttVJoXE: 50_000,
  prod_Ehn20BFRYvyUh: 100_000,
};

/**
 * The MailerLite group of each purchase: its automation sends the purchase mail. One place for the Whop route and for
 * the payments loaded by hand. The reservation one is optional: without it a reservation sends no mail.
 */
export const grupoDeCompra = (clave: Nivel | "reserva"): string | undefined =>
  ({
    "247": process.env.MAILERLITE_GROUP_ID_COMPRA_247,
    "777": process.env.MAILERLITE_GROUP_ID_COMPRA_777,
    "1997": process.env.MAILERLITE_GROUP_ID_COMPRA_1997,
    reserva: process.env.MAILERLITE_GROUP_ID_COMPRA_RESERVA,
  })[clave];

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

/** Either a tier or a reservation, with its pesos. Neither: a product that is not from this launch. */
export type Compra = { pago: string; email: string; nivel: Nivel | null; reserva: number | null; monto: number | null };

type Importe = number | { amount?: string; currency?: string } | null | undefined;

/**
 * The payment inside a `payment.succeeded` event. Older API versions nest the product and the email, and
 * send the totals as numbers instead of { amount, currency }. The amount kept is always in dollars: what was
 * charged in another currency comes with its value in «usd_total».
 */
export function leerCompra(datos: unknown): Compra {
  const pago = (datos ?? {}) as {
    id?: string;
    customer_email?: string | null;
    user?: { email?: string | null } | null;
    line_items?: { product_id?: string | null }[] | null;
    product?: { id?: string } | null;
    total?: Importe;
    usd_total?: Importe;
    currency?: string | null;
  };
  const productos = [...(pago.line_items ?? []).map((item) => item.product_id), pago.product?.id];
  const segun = <T,>(lista: Record<string, T>) => productos.map((id) => (id ? lista[id] : undefined)).find(Boolean) ?? null;
  const enDolares = (importe: Importe, moneda: string | null | undefined) => {
    const [cantidad, en] = typeof importe === "object" ? [importe?.amount, importe?.currency] : [importe, moneda];
    return en?.toLowerCase() === "usd" && Number(cantidad) > 0 ? Number(cantidad) : null;
  };
  return {
    pago: pago.id ?? "",
    email: (pago.customer_email ?? pago.user?.email ?? "").trim().toLowerCase(),
    nivel: segun(NIVEL_POR_PRODUCTO),
    reserva: segun(RESERVA_POR_PRODUCTO),
    monto: enDolares(pago.total, pago.currency) ?? enDolares(pago.usd_total, "usd"),
  };
}
