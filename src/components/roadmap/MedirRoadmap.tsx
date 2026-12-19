"use client";

import { useEffect } from "react";
import { medir } from "@/lib/medir";

/** For the team panel: she opened her roadmap, saved it as a PDF or went from here to WhatsApp. Renders nothing. */
export function MedirRoadmap({ codigo }: { codigo: string }) {
  useEffect(() => {
    medir({ codigo, tipo: "roadmap" });
    const alImprimir = () => medir({ codigo, tipo: "pdf" });
    const alTocar = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('[data-sierra="whatsapp"]')) medir({ codigo, tipo: "whatsapp", detalle: "roadmap" });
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
