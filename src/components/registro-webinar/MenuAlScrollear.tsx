"use client";

import { useEffect, useState, type ReactNode } from "react";

const UMBRAL = 120; // px scrolled before the phone menu slides in

/**
 * Header shell. On phones the menu starts hidden (so the first screen goes to the hero and the
 * button) and slides down once the visitor scrolls. From `sm` up it is the usual sticky header.
 */
export function MenuAlScrollear({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [esCelu, setEsCelu] = useState(false);

  useEffect(() => {
    const celu = window.matchMedia("(max-width: 639px)");
    const alScrollear = () => setVisible(window.scrollY > UMBRAL);
    const alCambiar = () => setEsCelu(celu.matches);
    alScrollear();
    alCambiar();
    window.addEventListener("scroll", alScrollear, { passive: true });
    celu.addEventListener("change", alCambiar);
    return () => {
      window.removeEventListener("scroll", alScrollear);
      celu.removeEventListener("change", alCambiar);
    };
  }, []);

  return (
    <header
      data-visible={visible}
      // While it is hidden on a phone, nothing inside can be focused or read.
      inert={esCelu && !visible}
      className="z-40 border-b border-linea/60 bg-crema/90 backdrop-blur transition-transform duration-300 ease-out max-sm:fixed max-sm:inset-x-0 max-sm:top-0 max-sm:-translate-y-full max-sm:data-[visible=true]:translate-y-0 sm:sticky sm:top-0"
    >
      {children}
    </header>
  );
}
