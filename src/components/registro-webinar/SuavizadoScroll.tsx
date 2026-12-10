"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

/** Scroll suave con Lenis (solo con rueda o trackpad; en el celular queda el scroll nativo). */
export function SuavizadoScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      lerp: 0.1,
      autoRaf: true,
      // Los botones «Reservar» bajan suave hasta la ficha, sin quedar tapados por el menú fijo.
      anchors: { offset: -72 },
    });
    return () => lenis.destroy();
  }, []);
  return null;
}
