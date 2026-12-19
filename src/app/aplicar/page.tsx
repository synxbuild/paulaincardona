import type { Metadata } from "next";
import { aplicarAlPrograma } from "./acciones";
import { Franja } from "@/components/agenda/MarcoAgenda";
import { FormularioAplicacion } from "@/components/aplicar/FormularioAplicacion";
import { PREGUNTAS_PROGRAMA } from "@/components/aplicar/preguntas";
import { FORMULARIO, PORTADA } from "@/components/aplicar/venta";
import { FOTOS } from "@/components/registro-webinar/fotos";
import { Antetitulo, Destello, Destellos, Estrella, Polaroid } from "@/components/registro-webinar/ui";

export const metadata: Metadata = {
  title: "Implementemos juntas tu 2027 · Paula Incardona",
  description: "Aplicá al programa de Paula Incardona para implementar tu 2027.",
  robots: { index: false, follow: false },
};

// Sales form: one screen, the headline and the form already open. Nothing else on purpose: no sections, no
// pop-up, no menu. Texts: src/components/aplicar/venta.ts · Questions and scoring: src/components/aplicar/preguntas.ts
export default function AplicarPage() {
  const [antes, despues] = PORTADA.titulo.split("2027");
  return (
    <>
      <Franja>{PORTADA.franja}</Franja>
      <main className="relative overflow-hidden px-4 pb-14 pt-7 sm:px-6 lg:flex lg:min-h-[calc(100svh-2.5rem)] lg:items-center lg:py-12">
        <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center lg:gap-14">
          <div className="min-w-0 text-center lg:text-left">
            <div className="flex items-center justify-center gap-3 lg:justify-start">
              <Estrella /> <Antetitulo>{PORTADA.antetitulo}</Antetitulo> <Estrella />
            </div>
            <h1 className="mt-3 text-balance font-display text-[2rem] font-black leading-[1] tracking-[-0.03em] [text-shadow:2px_2px_0_var(--color-sombra)] min-[400px]:text-[2.25rem] sm:text-5xl lg:text-[3.6rem] lg:[text-shadow:4px_4px_0_var(--color-sombra)]">
              {antes}
              <span className="text-acento">2027</span>
              {despues}
            </h1>
            <p className="mx-auto mt-3 max-w-[30rem] text-pretty text-[16px] leading-relaxed text-texto sm:text-lg lg:mx-0 lg:mt-5">{PORTADA.bajada}</p>

            {/* Desktop only: on the phone the first question comes right after the headline. */}
            <div className="relative mt-8 hidden h-[19rem] max-w-[26rem] lg:block">
              <Polaroid foto={FOTOS.retrato} sizes="220px" posicion="50% 20%" className="absolute left-2 top-0 w-[13rem] -rotate-3" cargarYa />
              <Polaroid foto={FOTOS.libros} sizes="180px" className="absolute bottom-0 right-4 w-[10.5rem] rotate-[5deg]" />
              <Destellos className="-right-2 top-0 scale-75" />
              <Destello className="titila absolute -left-4 bottom-10 h-5 w-5 text-adorno" />
            </div>
          </div>

          <section aria-label="Tu aplicación" className="mx-auto w-full max-w-[34rem] rounded-[20px] border border-tinta bg-papel px-5 pb-6 pt-6 shadow-[6px_6px_0_var(--color-sombra)] sm:px-8 sm:pb-8 sm:pt-8">
            <FormularioAplicacion preguntas={PREGUNTAS_PROGRAMA} textos={FORMULARIO} accion={aplicarAlPrograma} mide />
          </section>
        </div>
      </main>
    </>
  );
}
