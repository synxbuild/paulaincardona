import type { CSSProperties } from "react";
import Link from "next/link";
import { KeyRound, Lock, MailCheck } from "lucide-react";
import { Antetitulo, BordeRasgado, Destellos, Estrella, FasesLunares, Logo, Luna, SelloCircular } from "@/components/registro-webinar/ui";
import { FormularioAcceso } from "./FormularioAcceso";
import { ACCESO } from "./contenido";

const ICONOS_CONFIANZA = [KeyRound, Lock, MailCheck];
const FASES = ["creciente", "cuarto", "llena"] as const;

// The door of the mini app: asks for the email and sends the personal link again.
// Phone: the roadmap drawn on a dark band, then the form. Desktop: the two side by side.
export function Acceso() {
  return (
    <main className="min-h-screen lg:grid lg:grid-cols-2">
      {/* The roadmap, drawn as paper sheets on a dark band (like the gift in /aplicar-roadmap) */}
      <section className="relative bg-oscuro grano px-6 pb-9 pt-6 text-crema sm:pb-14 sm:pt-7 lg:flex lg:flex-col lg:items-center lg:justify-center lg:px-12 lg:py-16">
        <div className="lg:hidden">
          <BordeRasgado lado="abajo" color="var(--color-oscuro)" semilla={37} />
        </div>
        <div className="flex justify-center lg:absolute lg:left-10 lg:top-8">
          <Logo bajada={false} />
        </div>
        <Destellos className="right-[6%] top-24 hidden scale-75 text-crema sm:block" />
        <Hojas />
      </section>

      {/* The form */}
      <section className="flex items-center justify-center px-5 pb-12 pt-9 sm:pt-12 lg:px-12">
        <div className="w-full max-w-[28rem] text-center lg:text-left">
          <div className="flex items-center justify-center gap-3 lg:justify-start">
            <Estrella /> <Antetitulo>{ACCESO.antetitulo}</Antetitulo> <Estrella />
          </div>
          <h1 className="mt-3 text-balance font-display text-[2.3rem] font-black leading-[1.02] tracking-[-0.02em] sm:text-5xl">
            {ACCESO.titulo}
          </h1>
          <p className="mt-4 text-pretty leading-relaxed text-texto">{ACCESO.texto}</p>
          <FormularioAcceso />
          <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 lg:justify-start">
            {ACCESO.confianza.map((texto, i) => {
              const Icono = ICONOS_CONFIANZA[i] ?? Lock;
              return (
                <li key={texto} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-gris">
                  <Icono aria-hidden className="h-3.5 w-3.5 text-acento" strokeWidth={2.2} />
                  {texto}
                </li>
              );
            })}
          </ul>
          <p className="mt-8 border-t border-linea pt-6 text-sm text-gris">
            {ACCESO.sinRoadmap}{" "}
            <Link href="/aplicar-roadmap" className="font-semibold text-acento underline underline-offset-4 transition-colors hover:text-tinta">
              {ACCESO.aplicar}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

/** Three paper sheets fanned out: the cover on top, two pages behind it. They open up on load. */
function Hojas() {
  const { hoja } = ACCESO;
  return (
    <div aria-hidden className="mx-auto mt-6 w-[12.5rem] sm:mt-10 sm:w-[18rem] lg:mt-0 lg:w-[20rem]">
      <div className="relative">
        {/* Pages behind the cover */}
        {[-7, 5].map((giro, i) => (
          <div
            key={giro}
            style={{ "--retraso": `${120 + i * 90}ms`, rotate: `${giro}deg` } as CSSProperties}
            className="abanico absolute inset-0 rounded-[6px] bg-papel/90 p-6 shadow-[0_14px_30px_rgba(0,0,0,0.35)]"
          >
            <div className="h-2.5 w-1/3 rounded-full bg-linea" />
            <div className="mt-5 space-y-2.5">
              {[90, 75, 82, 60, 70].map((ancho) => (
                <div key={ancho} className="h-2 rounded-full bg-linea/70" style={{ width: `${ancho}%` }} />
              ))}
            </div>
          </div>
        ))}

        {/* The cover */}
        <div
          style={{ "--retraso": "60ms" } as CSSProperties}
          className="entra relative -rotate-[1.5deg] rounded-[6px] bg-papel p-5 text-tinta shadow-[0_18px_40px_rgba(0,0,0,0.4)] sm:p-7"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-acento">{hoja.etiqueta}</p>
          <p className="mt-2 font-display font-black leading-none tracking-[-0.03em]">
            <span className="block text-[1.35rem] sm:text-[1.9rem]">{hoja.titulo}</span>
            <span className="block text-[2.9rem] text-acento [text-shadow:3px_3px_0_var(--color-sombra)] sm:text-[4.2rem]">2027</span>
          </p>
          <div className="mt-4 border-t border-tinta pt-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gris">{hoja.para}</p>
            <p className="-mb-1 mt-1 font-manuscrita text-[3rem] leading-[0.8] text-acento sm:text-[4.5rem]">vos</p>
          </div>
          <ul className="mt-3 hidden sm:block">
            {hoja.secciones.map((texto, i) => (
              <li key={texto} className="flex items-center gap-2.5 border-b border-dashed border-linea py-2 text-[13px] font-semibold last:border-b-0">
                <Luna fase={FASES[i]} className="h-4 w-4 text-acento" />
                {texto}
              </li>
            ))}
          </ul>
          <div className="hidden sm:block">
            <FasesLunares className="mt-3 scale-[0.6] text-acero" />
          </div>
        </div>

        <SelloCircular texto={hoja.sello} className="gira absolute -right-9 -top-8 z-10 h-[4.5rem] w-[4.5rem] sm:-right-10 sm:-top-9 sm:h-24 sm:w-24" />
      </div>
      <p className="mt-5 flex items-center justify-center gap-2 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.1em] text-crema/70 sm:mt-7 sm:tracking-[0.18em]">
        <Lock aria-hidden className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
        {hoja.nota}
      </p>
    </div>
  );
}
