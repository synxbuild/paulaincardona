import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { IconoWhatsApp } from "@/components/registro-webinar/IconoWhatsApp";
import { ENVIADA } from "@/components/aplicar/venta";
import type { Destino } from "./cookie";

const BORDO =
  "group inline-flex items-center justify-center gap-3 rounded-[10px] bg-gradient-to-br from-[#a12323] via-acento to-[#4a0909] px-7 py-4 text-center text-sm font-semibold uppercase tracking-[0.1em] text-white ring-1 ring-inset ring-white/15 transition hover:brightness-110";

/**
 * The button for each person's next step: WhatsApp (green) or the calendar.
 * Used on /aplicar/enviada and at the end of the roadmap. Without a WhatsApp number it shows what is missing.
 */
export function BotonDestino({
  destino,
  link,
  boton,
  bajada,
  origen,
}: {
  destino: Destino;
  link: string;
  boton: string;
  bajada?: string;
  /** Where the click happens, for the tracking. */
  origen: string;
}) {
  if (destino === "agenda") {
    return (
      <div className="flex flex-col items-center gap-3">
        <Link href={link || "/agenda"} data-sierra-target={origen} data-medir="aplicar" className={BORDO}>
          {boton}
          <Punta />
        </Link>
        {bajada && <p className="text-sm opacity-80">{bajada}</p>}
      </div>
    );
  }

  if (!link) {
    return (
      <p className="rounded-[10px] border-2 border-dashed border-amber-500 bg-amber-200 px-6 py-4 text-sm font-semibold text-tinta">
        {ENVIADA.falta}
      </p>
    );
  }

  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      data-sierra="whatsapp"
      data-sierra-target={origen}
      className="halo group relative flex w-full max-w-[26rem] items-center gap-4 overflow-hidden rounded-full bg-gradient-to-r from-[#1c8448] to-[#25a55f] py-3 pl-3 pr-6 text-left text-white shadow-[0_10px_24px_rgb(31_143_78/0.35)] transition hover:-translate-y-0.5 hover:brightness-110"
    >
      <span aria-hidden className="brillo pointer-events-none absolute inset-y-0 left-0 w-1/4 -skew-x-12 bg-white/25 blur-[2px] print:hidden" />
      <span aria-hidden className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-[#1f8f4e]">
        <IconoWhatsApp className="h-6 w-6" />
      </span>
      <span className="relative flex-1 leading-tight">
        <span className="block text-[14px] font-bold uppercase tracking-[0.02em] sm:text-[15px] sm:tracking-[0.06em]">{boton}</span>
        {bajada && <span className="mt-0.5 block text-[13px] text-white/85">{bajada}</span>}
      </span>
      <ArrowRight aria-hidden className="empuja relative h-5 w-5 shrink-0 transition group-hover:translate-x-1" strokeWidth={2.2} />
    </a>
  );
}

function Punta() {
  return <ArrowRight aria-hidden className="h-5 w-5 shrink-0 transition group-hover:translate-x-1" strokeWidth={2.2} />;
}
