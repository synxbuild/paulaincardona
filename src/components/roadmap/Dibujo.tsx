"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { alLlegar } from "./alLlegar";

/**
 * Plays what it holds once, when she gets there (styles: «Drawings», in mini-app.css). A drawing is
 * complete by itself; only one still further down the page goes back to its start and waits. So without
 * JavaScript, with reduced motion and on paper it is always whole.
 */
export function Dibujo({ children, className }: { children: ReactNode; className?: string }) {
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pieza = caja.current;
    if (!pieza) return;
    const soltar = alLlegar(pieza, () => {
      pieza.dataset.dibujo = "dibuja";
    });
    if (soltar) pieza.dataset.dibujo = "espera";
    return soltar;
  }, []);

  return (
    <div ref={caja} className={className}>
      {children}
    </div>
  );
}
