import type { Metadata } from "next";
import { AGENDA, DURACION } from "@/components/agenda/contenido";
import { AvisoAplicacion } from "@/components/agenda/AvisoAplicacion";
import { Calendario } from "@/components/agenda/Calendario";
import { Franja, MarcoAgenda } from "@/components/agenda/MarcoAgenda";
import { FOTOS } from "@/components/registro-webinar/fotos";
import { Pie } from "@/components/registro-webinar/Pie";
import { Antetitulo, Bajada, Destello, Destellos, Estrella, Logo, Polaroid } from "@/components/registro-webinar/ui";

export const metadata: Metadata = {
  title: "Agendá tu llamada de claridad · Paula Incardona",
  description: `Llamada de claridad de ${DURACION} con el equipo de Paula Incardona, para quienes estuvieron en la masterclass.`,
  robots: { index: false, follow: false },
};

// Booking page after the webinar, and where the form sends who can invest USD 500 or more. Desktop: intro and points on the left, calendar on the right.
// Phone: intro, then the calendar right away, then the points.
export default function AgendaPage() {
  return (
    <MarcoAgenda>
      <Franja>{AGENDA.franja}</Franja>

      <main className="relative px-5 pb-10 pt-8 sm:px-6 md:pt-12">
        <Destellos className="right-2 top-24 hidden scale-75 md:block lg:right-[4%]" />

        <div className="mx-auto max-w-6xl">
          <div className="flex justify-center lg:justify-start">
            <Logo />
          </div>
          <AvisoAplicacion />

          <div className="mt-8 grid gap-10 md:mt-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-x-14 lg:gap-y-10">
            {/* Intro: Paula's photo + headline */}
            <header className="text-center lg:text-left">
              <div className="relative mx-auto w-40 sm:w-48 lg:mx-0">
                <Polaroid
                  foto={FOTOS.cafe}
                  sizes="(min-width: 640px) 192px, 160px"
                  posicion="50% 28%"
                  className="relative -rotate-3"
                  cargarYa
                />
                <span
                  aria-hidden
                  className="absolute -right-24 bottom-6 rotate-[-8deg] font-manuscrita text-[2.1rem] leading-none text-acento sm:-right-28 sm:text-[2.4rem]"
                >
                  {AGENDA.notaFoto}
                </span>
                <Destello className="titila absolute -left-8 top-4 h-6 w-6 text-adorno" />
              </div>

              <div className="mt-8 flex items-center justify-center gap-3 lg:justify-start">
                <Estrella /> <Antetitulo>{AGENDA.antetitulo}</Antetitulo> <Estrella />
              </div>
              <h1 className="mt-4 text-balance font-display text-[2.3rem] font-black leading-[0.98] tracking-[-0.03em] [text-shadow:3px_3px_0_var(--color-sombra)] sm:text-5xl lg:text-[3.4rem] lg:[text-shadow:4px_4px_0_var(--color-sombra)]">
                {AGENDA.titulo}
              </h1>
              <Bajada className="mx-auto mt-4 max-w-[30rem] text-texto lg:mx-0">{AGENDA.bajada}</Bajada>
            </header>

            {/* Calendar: second on the phone, right column spanning both rows on desktop */}
            <section
              id="agendar"
              aria-labelledby="titulo-calendario"
              className="lg:col-start-2 lg:row-span-2 lg:row-start-1"
            >
              <div className="rounded-[18px] border border-tinta bg-papel p-2 shadow-[6px_6px_0_var(--color-cielo)] sm:p-4">
                <div className="border-b border-linea px-3 pb-3 pt-2 text-center sm:px-4">
                  <h2 id="titulo-calendario" className="font-display text-lg font-bold sm:text-xl">
                    {AGENDA.tituloCalendario}
                  </h2>
                  <p className="mt-1 text-[13px] text-gris">{AGENDA.bajadaCalendario}</p>
                </div>
                <Calendario />
              </div>
            </section>

            {/* What happens in the call */}
            <section aria-labelledby="titulo-puntos" className="lg:col-start-1 lg:row-start-2">
              <p id="titulo-puntos" className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-gris lg:text-left">
                ✦ {AGENDA.tituloPuntos} ✦
              </p>
              <ol className="mt-5 rounded-[18px] border border-tinta bg-papel p-6 md:p-7">
                {AGENDA.puntos.map((punto, i) => (
                  <li key={punto.titulo} className="flex gap-4 border-b border-linea py-4 first:pt-0 last:border-b-0 last:pb-0">
                    <span className="font-display text-3xl font-black leading-none text-acento">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="font-display text-lg font-semibold">{punto.titulo}</p>
                      <p className="mt-1 leading-relaxed text-texto">{punto.texto}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>
      </main>

      <Pie despedida="Te espero del otro lado" sello={`Llamada de claridad · ${DURACION}`} />
    </MarcoAgenda>
  );
}
