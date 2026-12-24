"use client";

import { useLayoutEffect, useState } from "react";
import { COOKIE_APLICACION, type DatosCookieAplicacion } from "./cookie";

export type Aplicacion = DatosCookieAplicacion & {
  /** True right after applying; false when it was read back later (a reload, or coming from the roadmap). */
  recien: boolean;
};

const CLAVE = "aplicacion";

/** In memory, so several components on the page read the same application and the Lead fires once. */
let actual: Aplicacion | null = null;

/**
 * The application this person just sent: undefined while reading, null if there is none. The first read
 * takes the cookie, deletes it and fires the pixel Lead; sessionStorage keeps it for a reload.
 */
export function useAplicacion(): Aplicacion | null | undefined {
  const [aplicacion, setAplicacion] = useState<Aplicacion | null>();
  // Layout effect: after the form, the page shows complete from its first paint, without a jump.
  // The browser's cookie and storage can only be read after mount.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useLayoutEffect(() => setAplicacion(leer()), []);
  return aplicacion;
}

function leer(): Aplicacion | null {
  const nueva = leerCookie();
  if (nueva) {
    document.cookie = `${COOKIE_APLICACION}=; Max-Age=0; Path=/`;
    actual = { ...nueva, recien: true };
    try {
      sessionStorage.setItem(CLAVE, JSON.stringify(nueva));
    } catch {
      /* blocked storage: only a reload loses it */
    }
    dispararLead(nueva.evento);
  }
  actual ??= leerGuardada();
  return actual;
}

function validar(datos: unknown): DatosCookieAplicacion | null {
  if (!datos || typeof datos !== "object") return null;
  const d = datos as Record<string, unknown>;
  if (d.destino !== "whatsapp" && d.destino !== "agenda" && d.destino !== "roadmap") return null;
  const texto = (clave: string) => (typeof d[clave] === "string" ? d[clave] : "");
  // The page opens this link by itself: only WhatsApp, whatever a tampered cookie says.
  const link = texto("link").startsWith("https://wa.me/") ? texto("link") : "";
  // The calendar /agenda embeds: only Calendly.
  const calendario = texto("calendario").startsWith("https://calendly.com/") ? texto("calendario") : "";
  return {
    evento: texto("evento"),
    destino: d.destino,
    link,
    calendario,
    nombre: texto("nombre"),
    email: texto("email"),
    codigo: texto("codigo"),
    roadmap: d.roadmap === true,
  };
}

function leerCookie(): DatosCookieAplicacion | null {
  const fila = document.cookie.split("; ").find((c) => c.startsWith(`${COOKIE_APLICACION}=`));
  if (!fila) return null;
  try {
    const base64 = fila.slice(COOKIE_APLICACION.length + 1).replace(/-/g, "+").replace(/_/g, "/");
    // The name may carry accents: atob gives bytes, not text.
    const bytes = Uint8Array.from(atob(base64), (letra) => letra.charCodeAt(0));
    return validar(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return null;
  }
}

function leerGuardada(): Aplicacion | null {
  try {
    const datos = validar(JSON.parse(sessionStorage.getItem(CLAVE) ?? "null"));
    return datos && { ...datos, recien: false };
  } catch {
    return null;
  }
}

/** Same event id as the server event, so Meta counts one. The pixel may still be loading: it waits a few seconds. */
function dispararLead(evento: string, intentos = 0) {
  if (!evento) return;
  if (window.fbq) window.fbq("track", "Lead", {}, { eventID: evento });
  else if (intentos < 40) window.setTimeout(() => dispararLead(evento, intentos + 1), 250);
}
