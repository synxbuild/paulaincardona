import type { ReactNode } from "react";
import { BOTON } from "./contenido";

/** Muestra un texto y resalta en amarillo lo que todavía está entre [corchetes]. */
export function Texto({ children }: { children: string }) {
  const partes = children.split(/(\[[^\]]+\])/g).filter(Boolean);
  return (
    <>
      {partes.map((parte, i) =>
        parte.startsWith("[") ? (
          <mark
            key={i}
            className="rounded bg-amber-200/70 px-1 text-inherit outline-1 outline-dashed outline-amber-500"
          >
            {parte}
          </mark>
        ) : (
          <span key={i}>{parte}</span>
        ),
      )}
    </>
  );
}

/** Lugar reservado para una foto o un mockup que todavía no tenemos. */
export function Hueco({ etiqueta, className = "" }: { etiqueta: string; className?: string }) {
  return (
    <div
      role="img"
      aria-label={etiqueta}
      className={`flex items-center justify-center bg-arena p-4 text-center text-sm text-gris ${className}`}
    >
      {etiqueta}
    </div>
  );
}

export function Antetitulo({
  children,
  claro = false,
  className = "",
}: {
  children: ReactNode;
  claro?: boolean;
  className?: string;
}) {
  return (
    <p
      className={`text-xs font-semibold uppercase tracking-[0.24em] sm:text-[13px] ${claro ? "text-linea" : "text-gris"} ${className}`}
    >
      {children}
    </p>
  );
}

/** Texto escrito a mano (Mrs Saint Delafield: necesita tamaño grande para leerse). */
export function Manuscrita({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`font-manuscrita text-[2.5rem] leading-[1.1] md:text-[2.75rem] ${className}`}>{children}</p>;
}

export function Sello({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`text-xs font-semibold uppercase tracking-[0.2em] ${className}`}>
      ✦ {children} ✦
    </p>
  );
}

/** Estrella de cuatro puntas. */
export function Estrella({ hueca = false, className = "" }: { hueca?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`h-4 w-4 shrink-0 ${className}`}>
      <path
        d="M12 0 L13.4 10.6 L24 12 L13.4 13.4 L12 24 L10.6 13.4 L0 12 L10.6 10.6 Z"
        fill={hueca ? "none" : "currentColor"}
        stroke={hueca ? "currentColor" : "none"}
        strokeWidth={hueca ? 1.2 : 0}
      />
    </svg>
  );
}

/** Flecha curva dibujada a mano. */
export function Flecha({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 70" aria-hidden fill="none" className={className}>
      <path
        d="M100 5 C 60 10, 90 60, 40 55 C 25 53, 15 45, 10 35"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path d="M10 35 L 8 50 M10 35 L 24 40" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/** Botón que lleva a la ficha de inscripción. */
export function BotonReserva({
  children = BOTON,
  chico = false,
  className = "",
}: {
  children?: ReactNode;
  chico?: boolean;
  className?: string;
}) {
  const tamano = chico
    ? "whitespace-nowrap rounded-lg px-3 py-2 text-[11px] tracking-[0.08em] sm:px-5 sm:py-3 sm:text-[13px]"
    : "rounded-[10px] px-8 py-5 text-sm tracking-[0.1em] sm:px-11 sm:text-[15px]";
  return (
    <a
      href="#inscripcion"
      className={`inline-flex items-center justify-center bg-tinta font-semibold uppercase text-white transition hover:-translate-y-0.5 hover:bg-black ${tamano} ${className}`}
    >
      {children}
    </a>
  );
}

/** Doble línea que separa bloques grandes. */
export function Divisor() {
  return <div aria-hidden className="h-1 border-y border-tinta" />;
}

export function Seccion({
  children,
  className = "",
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`px-6 py-20 md:py-24 ${className}`}>
      <div className="mx-auto max-w-6xl">{children}</div>
    </section>
  );
}
