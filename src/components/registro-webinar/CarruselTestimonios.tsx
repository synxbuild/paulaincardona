"use client";

import { useRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TESTIMONIOS } from "./contenido";

const GIROS = ["-rotate-[1.5deg]", "rotate-1", "-rotate-[0.5deg]", "rotate-[1.5deg]"];

/** Carrusel de capturas: se desliza con el dedo o el trackpad, y con las flechas en compu. */
export function CarruselTestimonios() {
  const pista = useRef<HTMLUListElement>(null);

  function mover(sentido: 1 | -1) {
    const el = pista.current;
    if (!el) return;
    const tarjeta = el.querySelector("li");
    const paso = tarjeta ? tarjeta.getBoundingClientRect().width + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: sentido * paso, behavior: "smooth" });
  }

  return (
    <div className="relative">
      <ul
        ref={pista}
        aria-label="Mensajes de alumnas"
        className="flex snap-x snap-mandatory items-start gap-6 overflow-x-auto overscroll-x-contain scroll-smooth px-[max(1.5rem,calc((100vw-72rem)/2))] pb-8 pt-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {TESTIMONIOS.items.map((t, i) => (
          <li key={t.archivo} className="w-[78vw] max-w-[330px] shrink-0 snap-center sm:w-[330px]">
            <figure
              className={`relative bg-papel p-2.5 pb-3 shadow-[0_8px_22px_rgba(42,38,34,0.14)] transition-[rotate,scale] duration-500 hover:rotate-0 hover:scale-[1.02] ${GIROS[i % GIROS.length]}`}
            >
              <span
                aria-hidden
                className="absolute left-1/2 top-0 z-10 block h-6 w-20 -translate-x-1/2 -translate-y-1/2 rotate-2 bg-[#e9dfcf]/85 shadow-[0_1px_2px_rgba(42,38,34,0.12)] [clip-path:polygon(3%_0,97%_4%,100%_50%,96%_100%,4%_96%,0_50%)]"
              />
              <Image
                src={`/registro-webinar/testimonios/${t.archivo}`}
                alt={t.alt}
                width={t.w}
                height={t.h}
                sizes="330px"
                className="h-auto w-full rounded-[3px]"
              />
            </figure>
          </li>
        ))}
      </ul>

      <div className="mt-2 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => mover(-1)}
          aria-label="Ver mensajes anteriores"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-tinta transition hover:bg-tinta hover:text-crema"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={1.6} />
        </button>
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gris">Desliza</span>
        <button
          type="button"
          onClick={() => mover(1)}
          aria-label="Ver más mensajes"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-tinta transition hover:bg-tinta hover:text-crema"
        >
          <ChevronRight className="h-5 w-5" strokeWidth={1.6} />
        </button>
      </div>
    </div>
  );
}
