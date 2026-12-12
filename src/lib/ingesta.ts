import "server-only";

import { cookies } from "next/headers";
import {
  CLAVES_UTM,
  COOKIE_FBCLID,
  COOKIE_UTM_PRIMERA,
  COOKIE_UTM_ULTIMA,
} from "@/components/registro-webinar/atribucion";

/**
 * Ingest webhook of the tracking partner: one POST per sign-up with the attribution data.
 * Only email goes out (no name, no phone). Required: event_id, occurred_at, email.
 * Everything else is sent only when we have it; missing fields are left out, never sent empty.
 *
 * Env vars (Vercel): INGEST_URL (base URL, without /api/ingest/landing) and INGEST_KEY.
 * Without them the webhook is skipped and logged, and the sign-up works the same.
 */

const RUTA = "/api/ingest/landing";
const FORM_ID = "masterclass-manifestacion";
const ESPERA_MS = 8000;

type Utm = Partial<Record<(typeof CLAVES_UTM)[number], string>>;

function leerUtm(valor: string | undefined): Utm | undefined {
  if (!valor) return undefined;
  try {
    const crudo = JSON.parse(valor) as Record<string, unknown>;
    const utm: Utm = {};
    for (const clave of CLAVES_UTM) {
      const v = crudo[clave];
      if (typeof v === "string" && v.trim()) utm[clave] = v.trim().slice(0, 200);
    }
    return Object.keys(utm).length > 0 ? utm : undefined;
  } catch {
    return undefined;
  }
}

/** Reads the attribution cookies. Call it inside the server action (before `after`). */
export async function datosDeAtribucion() {
  const jar = await cookies();
  const texto = (nombre: string) => jar.get(nombre)?.value?.trim() || undefined;
  return {
    utm_first: leerUtm(texto(COOKIE_UTM_PRIMERA)),
    utm_last: leerUtm(texto(COOKIE_UTM_ULTIMA)),
    fbclid: texto(COOKIE_FBCLID),
    fbp: texto("_fbp"),
    fbc: texto("_fbc"),
  };
}

export type RegistroParaIngesta = {
  /** Same id as the eventID of the CompleteRegistration pixel event, so Meta can deduplicate. */
  eventId: string;
  occurredAt: Date;
  email: string;
  landingUrl?: string;
  atribucion: Awaited<ReturnType<typeof datosDeAtribucion>>;
};

/** Sends the webhook. Never throws: a failure is logged and the sign-up is not affected. */
export async function enviarAIngesta({ eventId, occurredAt, email, landingUrl, atribucion }: RegistroParaIngesta) {
  const base = process.env.INGEST_URL?.replace(/\/+$/, "");
  const clave = process.env.INGEST_KEY;
  if (!base || !clave) {
    console.warn("INGESTA_SIN_CONFIGURAR: faltan INGEST_URL o INGEST_KEY, no se envió el webhook");
    return;
  }

  const esPrueba =
    process.env.VERCEL_ENV !== "production" || URL.parse(landingUrl ?? "")?.searchParams.get("test") === "1";

  const cuerpo = Object.fromEntries(
    Object.entries({
      event_id: eventId,
      occurred_at: occurredAt.toISOString().replace(/\.\d{3}Z$/, "Z"),
      email,
      form_id: FORM_ID,
      ...atribucion,
      landing_url: landingUrl,
      is_test: esPrueba,
    }).filter(([, valor]) => valor !== undefined && valor !== ""),
  );

  try {
    const respuesta = await fetch(`${base}${RUTA}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-ingest-key": clave },
      body: JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(ESPERA_MS),
    });
    if (!respuesta.ok) {
      console.error(`INGESTA_FALLO ${respuesta.status} ${cuerpo.event_id}`);
    }
  } catch (error) {
    console.error(`INGESTA_ERROR ${cuerpo.event_id} ${error instanceof Error ? error.message : String(error)}`);
  }
}
