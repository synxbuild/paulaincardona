"use client";

import { useEffect, useRef } from "react";

type Estrella = { x: number; y: number; vx: number; vy: number; r: number; fase: number; clara: boolean };

const DISTANCIA = 130; // px: closer than this, two stars join with a line
const ALCANCE_MOUSE = 170; // px: stars this close to the pointer join it
const ACERO = "141, 161, 185";
const CREMA = "224, 228, 222";

/**
 * Starry background for dark sections: slow drifting stars that join into constellations when they
 * come close, and reach toward the pointer. It covers its parent (which must be `relative`), pauses
 * when off screen, and stays as one still frame with reduced motion.
 */
export function CieloEstelar({ className = "" }: { className?: string }) {
  const lienzo = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = lienzo.current;
    const padre = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !padre || !ctx) return;

    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ancho = 0;
    let alto = 0;
    let estrellas: Estrella[] = [];
    let mouse: { x: number; y: number } | null = null;
    let cuadro = 0;
    let visible = false;

    const sembrar = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ancho = padre.clientWidth;
      alto = padre.clientHeight;
      canvas.width = ancho * dpr;
      canvas.height = alto * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cantidad = Math.min(90, Math.round((ancho * alto) / 15000));
      estrellas = Array.from({ length: cantidad }, () => ({
        x: Math.random() * ancho,
        y: Math.random() * alto,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: 0.6 + Math.random() * 1.3,
        fase: Math.random() * Math.PI * 2,
        clara: Math.random() < 0.25,
      }));
    };

    const dibujar = (t: number) => {
      ctx.clearRect(0, 0, ancho, alto);
      // Lines between close stars: the closer, the brighter.
      for (let i = 0; i < estrellas.length; i++) {
        const a = estrellas[i];
        for (let j = i + 1; j < estrellas.length; j++) {
          const b = estrellas[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > DISTANCIA) continue;
          ctx.strokeStyle = `rgba(${ACERO}, ${(1 - d / DISTANCIA) * 0.32})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        if (mouse) {
          const d = Math.hypot(a.x - mouse.x, a.y - mouse.y);
          if (d < ALCANCE_MOUSE) {
            ctx.strokeStyle = `rgba(${CREMA}, ${(1 - d / ALCANCE_MOUSE) * 0.45})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }
      // The stars, twinkling softly.
      for (const e of estrellas) {
        const brillo = 0.55 + 0.45 * Math.sin(t / 900 + e.fase);
        ctx.fillStyle = `rgba(${e.clara ? CREMA : ACERO}, ${brillo})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const mover = () => {
      for (const e of estrellas) {
        // A gentle pull toward the pointer, so the stars gather around it.
        if (mouse) {
          const dx = mouse.x - e.x;
          const dy = mouse.y - e.y;
          const d = Math.hypot(dx, dy);
          if (d < ALCANCE_MOUSE && d > 20) {
            e.vx += (dx / d) * 0.006;
            e.vy += (dy / d) * 0.006;
          }
        }
        const v = Math.hypot(e.vx, e.vy);
        if (v > 0.45) {
          e.vx *= 0.45 / v;
          e.vy *= 0.45 / v;
        }
        e.x += e.vx;
        e.y += e.vy;
        if (e.x < -10) e.x = ancho + 10;
        if (e.x > ancho + 10) e.x = -10;
        if (e.y < -10) e.y = alto + 10;
        if (e.y > alto + 10) e.y = -10;
      }
    };

    const bucle = (t: number) => {
      mover();
      dibujar(t);
      cuadro = requestAnimationFrame(bucle);
    };

    const arrancar = () => {
      if (quieto) {
        dibujar(0);
        return;
      }
      cancelAnimationFrame(cuadro);
      if (visible) cuadro = requestAnimationFrame(bucle);
    };

    sembrar();
    arrancar();

    const alMover = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const caja = padre.getBoundingClientRect();
      const x = e.clientX - caja.left;
      const y = e.clientY - caja.top;
      mouse = x >= 0 && y >= 0 && x <= caja.width && y <= caja.height ? { x, y } : null;
    };
    const alSalir = () => {
      mouse = null;
    };
    padre.addEventListener("pointermove", alMover);
    padre.addEventListener("pointerleave", alSalir);

    const tamano = new ResizeObserver(() => {
      if (padre.clientWidth === ancho && padre.clientHeight === alto) return;
      sembrar();
      arrancar();
    });
    tamano.observe(padre);

    const vista = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      arrancar();
      if (!visible) cancelAnimationFrame(cuadro);
    });
    vista.observe(padre);

    return () => {
      cancelAnimationFrame(cuadro);
      tamano.disconnect();
      vista.disconnect();
      padre.removeEventListener("pointermove", alMover);
      padre.removeEventListener("pointerleave", alSalir);
    };
  }, []);

  return <canvas ref={lienzo} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
