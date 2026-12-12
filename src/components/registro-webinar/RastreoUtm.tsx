"use client";

import { useEffect } from "react";
import { CLAVES_UTM, COOKIE_FBCLID, COOKIE_UTM_PRIMERA, COOKIE_UTM_ULTIMA } from "./atribucion";

const NOVENTA_DIAS = 60 * 60 * 24 * 90;

function guardar(nombre: string, valor: string) {
  const seguro = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${nombre}=${encodeURIComponent(valor)}; Max-Age=${NOVENTA_DIAS}; Path=/; SameSite=Lax${seguro}`;
}

function leer(nombre: string) {
  return document.cookie.split("; ").find((c) => c.startsWith(`${nombre}=`));
}

/**
 * Remembers where the visitor came from, so the sign-up can report it.
 * - First touch: the UTMs of the first visit that carried any (kept for 90 days, never overwritten).
 * - Last touch: the UTMs of the most recent visit that carried any.
 * - fbclid from Meta ads, plus the `_fbc` cookie in Meta's format if the pixel has not set it yet.
 * Visits without UTMs (direct, typed URL) change nothing. It renders nothing.
 */
export function RastreoUtm() {
  useEffect(() => {
    const params = new URLSearchParams(location.search);

    const utm: Record<string, string> = {};
    for (const clave of CLAVES_UTM) {
      const valor = params.get(`utm_${clave}`)?.trim().slice(0, 200);
      if (valor) utm[clave] = valor;
    }
    if (Object.keys(utm).length > 0) {
      const json = JSON.stringify(utm);
      guardar(COOKIE_UTM_ULTIMA, json);
      if (!leer(COOKIE_UTM_PRIMERA)) guardar(COOKIE_UTM_PRIMERA, json);
    }

    const fbclid = params.get("fbclid")?.trim().slice(0, 500);
    if (fbclid) {
      guardar(COOKIE_FBCLID, fbclid);
      if (!leer("_fbc")) guardar("_fbc", `fb.1.${Date.now()}.${fbclid}`);
    }
  }, []);

  return null;
}
