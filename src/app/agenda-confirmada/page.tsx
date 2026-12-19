import type { Metadata } from "next";
import { AgendaRegistrada } from "@/components/agenda/AgendaRegistrada";
import { CONFIRMADA, DURACION } from "@/components/agenda/contenido";
import { Franja, MarcoAgenda } from "@/components/agenda/MarcoAgenda";
import { FOTOS } from "@/components/registro-webinar/fotos";
import { Pie } from "@/components/registro-webinar/Pie";
import { Antetitulo, Destello, Destellos, Estrella, Logo, Manuscrita, Polaroid } from "@/components/registro-webinar/ui";

export const metadata: Metadata = {
  title: "¡Tu llamada está confirmada! · Paula Incardona",
  robots: { index: false, follow: false },
};

// Confirmation page after booking the clarity call (/agenda comes here).
export default function AgendaConfirmadaPage() {
  return (
    <MarcoAgenda>
      <AgendaRegistrada />
      <Franja>{CONFIRMADA.franja}</Franja>

      <main className="relative mx-auto flex max-w-[720px] flex-col items-center px-6 pb-6 pt-10 text-center">
        <Destellos className="left-0 top-36 hidden scale-75 sm:block md:-left-16" />
        <Destello className="titila absolute right-2 top-56 hidden h-7 w-7 sm:block md:-right-10" />

        <Logo />

        <div className="mt-10 flex items-center gap-3">
          <Estrella /> <Antetitulo>{CONFIRMADA.antetitulo}</Antetitulo> <Estrella />
        </div>
        <h1 className="mt-4 max-w-[34rem] text-balance font-display text-[2rem] font-black leading-[1.05] tracking-[-0.02em] sm:text-5xl">
          {CONFIRMADA.titulo}
        </h1>
        <Manuscrita className="mt-3 text-balance text-[2rem] text-acento md:text-[2.4rem]">{CONFIRMADA.gracias}</Manuscrita>

        <ol className="mt-10 w-full rounded-[18px] border border-tinta bg-papel p-6 text-left md:p-8">
          {CONFIRMADA.pasos.map((paso, i) => (
            <li key={paso.titulo} className="flex gap-4 border-b border-linea py-4 first:pt-0 last:border-b-0 last:pb-0">
              <span className="font-display text-3xl font-black leading-none">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <p className="font-display text-lg font-semibold">{paso.titulo}</p>
                <p className="mt-1 leading-relaxed text-texto">{paso.texto}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-12 flex items-center gap-6 text-left">
          <Polaroid foto={FOTOS.mar} sizes="128px" className="relative w-28 shrink-0 rotate-3 sm:w-32" />
          <div>
            <p className="font-manuscrita text-[2.4rem] leading-none text-acento md:text-5xl">{CONFIRMADA.despedida}</p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-gris">{CONFIRMADA.firma}</p>
          </div>
        </div>
      </main>

      <Pie despedida="Nos vemos pronto" sello={`Llamada de claridad · ${DURACION}`} />
    </MarcoAgenda>
  );
}
