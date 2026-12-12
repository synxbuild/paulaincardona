"use client";

import { useEffect } from "react";
import { COOKIE_EVENTO_REGISTRO } from "./atribucion";

/**
 * On the thank-you page: fires the Meta Pixel CompleteRegistration event once, with eventID set to
 * the same id the ingest webhook received, so Meta can deduplicate it against the server event.
 * The cookie is deleted right away, so reloading the page does not count the sign-up twice.
 */
export function RegistroCompletado() {
  useEffect(() => {
    const fila = document.cookie.split("; ").find((c) => c.startsWith(`${COOKIE_EVENTO_REGISTRO}=`));
    if (!fila) return;
    const eventId = decodeURIComponent(fila.slice(COOKIE_EVENTO_REGISTRO.length + 1));
    document.cookie = `${COOKIE_EVENTO_REGISTRO}=; Max-Age=0; Path=/`;
    if (!eventId) return;

    // The pixel base code may still be loading: wait for it a few seconds at most.
    let intentos = 0;
    let espera = 0;
    const disparar = () => {
      if (window.fbq) {
        window.fbq("track", "CompleteRegistration", {}, { eventID: eventId });
        return;
      }
      if (++intentos < 40) espera = window.setTimeout(disparar, 250);
    };
    disparar();
    return () => window.clearTimeout(espera);
  }, []);

  return null;
}
