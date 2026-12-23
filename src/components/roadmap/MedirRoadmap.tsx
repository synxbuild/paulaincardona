"use client";

import { useEffect } from "react";
import { medir } from "@/lib/medir";

/** For the team panel: she opened her roadmap, saved it as a PDF, went from here to WhatsApp or tapped «Quiero aplicar». Renders nothing. */
export function MedirRoadmap({ codigo }: { codigo: string }) {
  useEffect(() => {
    medir({ codigo, tipo: "roadmap" });
    const alImprimir = () => medir({ codigo, tipo: "pdf" });
    const alTocar = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return;
      if (e.target.closest('[data-sierra="whatsapp"]')) medir({ codigo, tipo: "whatsapp", detalle: "roadmap" });
      // The page navigates away right after: medir() goes out with sendBeacon / keepalive.
      else if (e.target.closest('[data-medir="aplicar"]')) medir({ codigo, tipo: "aplicar" });
    };
    window.addEventListener("beforeprint", alImprimir);
    document.addEventListener("click", alTocar, { capture: true });
    return () => {
      window.removeEventListener("beforeprint", alImprimir);
      document.removeEventListener("click", alTocar, { capture: true });
    };
  }, [codigo]);

  return null;
}
