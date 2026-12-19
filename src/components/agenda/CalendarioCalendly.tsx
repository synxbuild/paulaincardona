"use client";

import Script from "next/script";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Aplicacion } from "@/components/aplicar/useAplicacion";
import { medir } from "@/lib/medir";

declare global {
  interface Window {
    Calendly?: {
      initInlineWidget: (opciones: {
        url: string;
        parentElement: HTMLElement;
        resize?: boolean;
        prefill?: { name?: string; email?: string };
        utm?: { utmSource?: string; utmContent?: string };
      }) => void;
    };
  }
}

/**
 * Calendly's official embed: it adjusts its own height. It opens with the name and email from the
 * application (sent to the iframe, never in its address), and the code travels as utm_content, so the
 * team finds the same person in the panel (/equipo).
 * After booking, Calendly tells this page and it goes to /agenda-confirmada (it works on any plan).
 */
export function CalendarioCalendly({ url, aplicacion }: { url: string; aplicacion: Aplicacion | null }) {
  const router = useRouter();
  const contenedor = useRef<HTMLDivElement>(null);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    const parentElement = contenedor.current;
    if (!listo || !parentElement || !window.Calendly) return;
    const destino = new URL(url);
    for (const [clave, valor] of [["hide_gdpr_banner", "1"], ["primary_color", "721010"], ["text_color", "1c2430"]]) {
      destino.searchParams.set(clave, valor);
    }
    parentElement.replaceChildren();
    window.Calendly.initInlineWidget({
      url: destino.toString(),
      parentElement,
      resize: true,
      ...(aplicacion
        ? { prefill: { name: aplicacion.nombre, email: aplicacion.email }, utm: { utmSource: "aplicacion", utmContent: aplicacion.codigo } }
        : {}),
    });
  }, [listo, url, aplicacion]);

  useEffect(() => {
    const alRecibir = (mensaje: MessageEvent) => {
      if (mensaje.origin !== "https://calendly.com") return;
      const datos = mensaje.data as { event?: string; payload?: { event?: { uri?: string } } } | null;
      const evento = datos?.event;
      if (evento === "calendly.event_scheduled") {
        // The last part of the address is the id of the booking: booking twice counts twice.
        medir({ lead: aplicacion?.evento, tipo: "agendo", detalle: datos?.payload?.event?.uri?.split("/").pop() });
        router.push("/agenda-confirmada");
      }
      // Its script sends the name and email only once, before the calendar is listening, so they get lost:
      // they go again when the calendar says it is ready.
      if (evento === "calendly.event_type_viewed" && aplicacion) {
        const payload = { name: aplicacion.nombre, email: aplicacion.email };
        mensaje.source?.postMessage({ event: "calendly.prefill", payload }, { targetOrigin: mensaje.origin });
      }
    };
    window.addEventListener("message", alRecibir);
    return () => window.removeEventListener("message", alRecibir);
  }, [router, aplicacion]);

  return (
    <>
      {/* The iframe is 100% of this height until Calendly sends its own. The first one it sends on phones is 2px,
          while it is still empty: the minimums keep the page from collapsing and jumping. */}
      <div ref={contenedor} className="h-[700px] min-h-[700px] min-w-[300px] [&>iframe]:min-h-[700px]" />
      <Script src="https://assets.calendly.com/assets/external/widget.js" strategy="afterInteractive" onReady={() => setListo(true)} />
    </>
  );
}
