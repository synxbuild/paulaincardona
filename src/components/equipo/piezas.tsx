import type { ReactNode } from "react";
import { CLOSERS, ESTADOS, TEMPERATURAS, type Closer, type Estado } from "./contenido";
import type { Temperatura } from "@/components/aplicar/preguntas";
import { FUENTES, type Fuente } from "@/lib/fuente";

/** Controls of the panel, all at thumb size on the phone and tighter with a mouse. */
export const CAMPO =
  "w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 outline-none transition-colors placeholder:text-slate-500 hover:border-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 sm:text-sm";
export const ALTO = "min-h-11 sm:min-h-10";
export const BOTON =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-medium transition-colors disabled:cursor-default disabled:opacity-50 sm:min-h-10";
export const BOTON_CLARO = `${BOTON} border border-slate-300 bg-white text-slate-800 hover:bg-slate-50`;

const COLOR_ESTADO: Record<Estado, [string, string]> = {
  nueva: ["bg-blue-50 text-blue-800", "bg-blue-600"],
  contactada: ["bg-amber-50 text-amber-900", "bg-amber-500"],
  agendada: ["bg-violet-50 text-violet-800", "bg-violet-600"],
  ausente: ["bg-orange-50 text-orange-900", "bg-orange-500"],
  pago: ["bg-cyan-50 text-cyan-900", "bg-cyan-600"],
  compro: ["bg-emerald-50 text-emerald-900", "bg-emerald-600"],
  descartada: ["bg-slate-100 text-slate-600", "bg-slate-400"],
};

export function Pastilla({ estado }: { estado: Estado }) {
  const [fondo, punto] = COLOR_ESTADO[estado];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${fondo}`}>
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${punto}`} />
      {ESTADOS[estado]}
    </span>
  );
}

const COLOR_CANAL: Record<Fuente, string> = {
  instagram: "bg-fuchsia-100 text-fuchsia-900",
  webinar: "bg-indigo-100 text-indigo-900",
  otro: "bg-slate-200 text-slate-800",
  organico: "bg-emerald-100 text-emerald-900",
};

/** Where she came from: Instagram, webinar, another link or organic (lib/fuente.ts). */
export function Canal({ canal }: { canal: Fuente }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${COLOR_CANAL[canal]}`}>{FUENTES[canal]}</span>;
}

const COLOR_CLOSER: Record<Closer, string> = {
  fran: "bg-blue-700",
  ismael: "bg-orange-700",
  dani: "bg-teal-700",
  aldana: "bg-violet-700",
  santiago: "bg-rose-700",
};

/** The closer of a lead: the initial, and the name for whoever needs it. */
export function Avatar({ closer, conNombre = false }: { closer: Closer | null; conNombre?: boolean }) {
  const nombre = closer ? CLOSERS[closer] : "Sin asignar";
  return (
    <span className="inline-flex items-center gap-1.5" title={nombre}>
      <span
        aria-hidden
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white ${closer ? COLOR_CLOSER[closer] : "bg-slate-400"}`}
      >
        {closer ? nombre[0] : "?"}
      </span>
      <span className={conNombre ? "" : "sr-only"}>{nombre}</span>
    </span>
  );
}

const NIVEL: Record<Temperatura, number> = { fria: 1, tibia: 2, caliente: 3 };

/** Three little bars, like a signal: how hot the lead is. */
export function Interes({ temperatura }: { temperatura: Temperatura }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span aria-hidden className="flex items-end gap-0.5">
        {[1, 2, 3].map((n) => (
          <span key={n} style={{ height: 4 + n * 2 }} className={`w-1 rounded-sm ${n <= NIVEL[temperatura] ? "bg-rose-600" : "bg-slate-200"}`} />
        ))}
      </span>
      {TEMPERATURAS[temperatura]}
    </span>
  );
}

export function Seccion({ titulo, accion, children }: { titulo: string; accion?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex min-h-6 items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-slate-900">{titulo}</h3>
        {accion}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export function Vacio({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div role="status" className="grow px-6 py-16 text-center">
      <p className="font-semibold text-slate-900">{titulo}</p>
      <p className="mx-auto mt-1 max-w-[36ch] text-sm text-slate-600">{texto}</p>
    </div>
  );
}
