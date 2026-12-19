import type { ReactNode } from "react";
import { PAGINA } from "./contenido";

// Every chapter is a framed navy sheet (.pizarra, in mini-app.css). «oscuro» is a darker sheet whose
// content is already written light on dark; «acento» keeps the burgundy sheet of the mantra.
const TONOS = {
  crema: { clase: "pizarra" },
  papel: { clase: "pizarra" },
  cielo: { clase: "pizarra" },
  oscuro: { clase: "bg-[#141b25] text-crema pizarra-oscura" },
  acento: { clase: "bg-acento grano text-crema" },
  /** The offer: a light sage sheet, set apart from the diagnosis. */
  salvia: { clase: "bg-cielo text-tinta pizarra-oferta" },
} as const;

/** One section of the roadmap: a strip on screen, a full A4 sheet with its footer in the PDF. */
export function Hoja({
  children,
  nombre,
  tono = "crema",
  id,
}: {
  children: ReactNode;
  /** Full name, for the footer of each sheet. */
  nombre: string;
  tono?: keyof typeof TONOS;
  id?: string;
}) {
  const { clase } = TONOS[tono];
  return (
    <section id={id} className={`hoja relative ${clase}`}>
      <span aria-hidden className="marco" />
      <div className="mx-auto w-full max-w-4xl pb-20 pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] pt-16 sm:pl-[max(2rem,env(safe-area-inset-left))] sm:pr-[max(2rem,env(safe-area-inset-right))] md:py-24 print:px-[16mm] print:py-[12mm]">{children}</div>
      <p className="hoja-pie hidden justify-between text-[11px] font-medium tracking-[0.04em] opacity-70 print:flex">
        <span>
          {nombre} · {PAGINA.pie}
        </span>
      </p>
    </section>
  );
}
