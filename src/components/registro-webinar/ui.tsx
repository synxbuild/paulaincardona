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
      className={`flex items-center justify-center border-2 border-dashed border-tinta/25 bg-tinta/5 p-4 text-center text-xs font-medium uppercase tracking-widest text-tinta/50 ${className}`}
    >
      {etiqueta}
    </div>
  );
}

export function Antetitulo({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`text-xs font-semibold uppercase tracking-[0.3em] text-acento ${className}`}>
      {children}
    </p>
  );
}

export function Manuscrita({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`font-manuscrita text-2xl text-acento md:text-3xl ${className}`}>{children}</p>;
}

export function Sello({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`text-xs font-semibold uppercase tracking-[0.25em] ${className}`}>
      ✦ {children} ✦
    </p>
  );
}

/** Estrella dibujada a mano. */
export function Estrella({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`h-5 w-5 shrink-0 ${className}`}>
      <path
        d="M12 2.5c.6 3.6 1.7 7 5.2 8.2-3.4 1-4.7 4.4-5.2 8.8-.6-4.3-1.8-7.7-5.3-8.7 3.6-1.3 4.7-4.6 5.3-8.3z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Flecha curva dibujada a mano. */
export function Flecha({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 60" aria-hidden fill="none" className={className}>
      <path
        d="M4 10c22 30 58 40 100 30"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M92 30l13 10-15 7"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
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
  const tamano = chico ? "whitespace-nowrap px-3 py-2 text-[11px] sm:px-4 sm:text-xs" : "px-8 py-4 text-base md:text-lg";
  return (
    <a
      href="#inscripcion"
      className={`inline-flex items-center justify-center rounded-full bg-acento font-semibold uppercase tracking-wider text-papel shadow-[0_6px_0_0_rgba(27,23,20,0.85)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_0_0_rgba(27,23,20,0.85)] active:translate-y-1 active:shadow-none ${tamano} ${className}`}
    >
      {children}
    </a>
  );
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
    <section id={id} className={`px-5 py-20 md:py-28 ${className}`}>
      <div className="mx-auto max-w-5xl">{children}</div>
    </section>
  );
}
