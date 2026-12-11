"use client";

import { useRef } from "react";
import { Play, Tv, X } from "lucide-react";
import { PAULA } from "./contenido";
import { Cinta, Foto } from "./ui";
import { FOTOS } from "./fotos";

const VIDEO = "/registro-webinar/paula-entrevista-tv.mp4";
const PORTADA = "/registro-webinar/paula-entrevista-tv.jpg";

/**
 * The TV interview clipping in «Quién es Paula». A glass play button sits on the photo; clicking it
 * opens the interview in a native <dialog> (closes with Esc, the X or a click outside).
 * The video is only requested when the dialog opens, and it pauses when the dialog closes.
 */
export function RecorteTV() {
  const dialogo = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  const abrir = () => {
    const d = dialogo.current;
    if (!d || d.open) return;
    d.showModal();
    document.documentElement.style.overflow = "hidden";
    video.current?.play().catch(() => {});
  };

  return (
    <>
      <figure className="group relative mx-auto mt-10 w-[280px] -rotate-3 bg-papel p-2.5 pb-3 shadow-[0_10px_24px_rgba(28,36,48,0.16)] transition-[rotate] duration-500 hover:rotate-0 md:mx-0 md:mt-9">
        <Cinta className="-top-3 left-1/2 -translate-x-1/2 rotate-3" />
        <button type="button" onClick={abrir} aria-label={PAULA.verEntrevista} className="relative block w-full cursor-pointer">
          <Foto foto={FOTOS.tv} sizes="280px" posicion="50% 30%" className="aspect-[4/3] w-full" />
          {/* Botón de vidrio: siempre visible, crece y se aclara al pasar el mouse */}
          <span
            aria-hidden
            className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.65),inset_0_-8px_16px_rgba(255,255,255,0.08),0_10px_26px_rgba(17,22,29,0.35)] ring-1 ring-white/55 backdrop-blur-md transition duration-300 group-hover:scale-110 group-hover:bg-white/30"
          >
            <Play className="ml-1 h-6 w-6 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]" fill="currentColor" strokeWidth={0} />
          </span>
        </button>
        <figcaption className="mt-2.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-gris">
          <Tv aria-hidden className="h-3.5 w-3.5" strokeWidth={1.8} />
          {PAULA.recorteTV}
        </figcaption>
      </figure>

      <dialog
        ref={dialogo}
        aria-label={PAULA.recorteTV}
        data-lenis-prevent
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        onClose={() => {
          video.current?.pause();
          document.documentElement.style.overflow = "";
        }}
        className="modal-registro m-auto overflow-visible bg-transparent p-0 backdrop:bg-[#11161d]/80 backdrop:backdrop-blur-[3px]"
      >
        <div className="relative">
          <video
            ref={video}
            src={VIDEO}
            poster={PORTADA}
            controls
            playsInline
            preload="none"
            className="block max-h-[85dvh] w-[min(100vw-2rem,26rem)] rounded-2xl bg-oscuro shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
            style={{ aspectRatio: "9 / 16" }}
          />
          <button
            type="button"
            onClick={() => dialogo.current?.close()}
            aria-label="Cerrar"
            className="absolute -right-2 -top-2 flex h-10 w-10 items-center justify-center rounded-full bg-papel text-tinta shadow-[0_6px_16px_rgba(0,0,0,0.3)] transition hover:bg-white sm:-right-4 sm:-top-4"
          >
            <X className="h-5 w-5" strokeWidth={1.8} />
          </button>
        </div>
      </dialog>
    </>
  );
}
