import type { CSSProperties } from "react";
import { Hand, HeartHandshake, Hourglass } from "lucide-react";
import { NUEVA_FORMA } from "./contenido";
import { CieloEstelar } from "./CieloEstelar";
import { Antetitulo, BordeRasgado, Cinta, Constelacion, Destello, Destellos, FasesLunares, Manuscrita, Texto, cantoRasgado } from "./ui";

// ④ La nueva forma de manifestar (fondo oscuro)
export function NuevaForma() {
  const { diccionario } = NUEVA_FORMA;
  return (
    <section className="relative my-5 bg-oscuro px-6 py-24 text-crema md:my-8 md:py-28">
      <BordeRasgado lado="arriba" color="var(--color-oscuro)" semilla={11} />
      <BordeRasgado lado="abajo" color="var(--color-oscuro)" semilla={29} />
      {/* Estrellas que se unen en constelaciones y siguen al mouse */}
      <CieloEstelar />
      <Destellos className="left-[6%] top-16 hidden md:block" />
      <Destello className="absolute right-[8%] top-[38%] hidden h-10 w-10 md:block" />
      <Constelacion animada className="absolute right-[5%] top-12 hidden w-56 text-adorno md:block" />
      <div className="relative mx-auto max-w-[1100px] text-center">
        <FasesLunares animada className="mb-8 text-crema/80" />
        <Antetitulo claro className="font-normal">
          {NUEVA_FORMA.antetitulo}
        </Antetitulo>
        <p className="titulo mx-auto mt-6 max-w-[960px]">
          <Texto>{NUEVA_FORMA.frase}</Texto>
        </p>

        <ol className="mt-14 grid gap-5 text-left md:grid-cols-3">
          {NUEVA_FORMA.conceptos.map((c, i) => {
            const Icono = [Hand, Hourglass, HeartHandshake][i] ?? Hand;
            return (
            // En el celu las tarjetas quedan pegadas arriba y se apilan una sobre otra al bajar.
            <li
              key={c.numero}
              // Only phones use the offset: there the cards are sticky and stack while scrolling.
              style={{ "--arriba": `${92 + i * 18}px` } as CSSProperties}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#2a3441] to-[#1f2834] p-7 pt-8 shadow-[0_-10px_30px_rgba(0,0,0,0.35)] transition duration-500 hover:-translate-y-1 hover:border-acero/50 max-md:sticky max-md:top-(--arriba) md:shadow-[0_24px_44px_rgba(0,0,0,0.28)]"
            >
              {/* Filete bordó arriba y el número romano grande de fondo, como marca de agua */}
              <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-acento via-[#a82626] to-acento" />
              <span
                aria-hidden
                className="pointer-events-none absolute -top-4 right-4 font-bajada text-[8rem] font-semibold italic leading-none text-white/[0.07] transition-colors duration-500 group-hover:text-white/[0.12]"
              >
                {c.numero}
              </span>

              <span className="relative flex items-center gap-3.5">
                <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#a12323] to-acento text-papel shadow-[0_0_0_5px_rgba(161,35,35,0.22)] ring-1 ring-inset ring-white/15">
                  <Icono className="h-5 w-5" strokeWidth={1.6} />
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-acero">
                  Renuncia {c.numero}
                </span>
              </span>
              <h3 className="relative mt-6 font-display text-[1.75rem] font-black leading-tight">
                <Texto>{c.titulo}</Texto>
              </h3>
              <span aria-hidden className="relative mt-4 block h-px w-12 bg-acero/60 transition-all duration-500 group-hover:w-20" />
              <p className="relative mt-4 leading-relaxed text-crema/75">
                <Texto>{c.texto}</Texto>
              </p>
            </li>
            );
          })}
        </ol>

        <div className="aparece mt-16 md:mt-20">
          <Manuscrita className="text-[3rem] md:text-[3.25rem]">{NUEVA_FORMA.apunta}</Manuscrita>
          <p className="mx-auto mt-2 max-w-[820px] font-display text-[1.6rem] font-semibold leading-tight md:text-[2.4rem]">
            «<Texto>{NUEVA_FORMA.fraseParaRecordar}</Texto>»
          </p>
        </div>

        {/* Tarjeta de diccionario */}
        <figure className="aparece relative mx-auto mt-16 max-w-[760px] -rotate-1 text-left text-tinta">
          <Cinta className="-top-3 left-1/2 -translate-x-1/2 rotate-2" />
          <div className="bg-crema grano p-7 pb-10 md:p-9 md:pb-12" style={{ clipPath: cantoRasgado(7) }}>
          <p className="font-display text-[2.5rem] font-black leading-tight">
            {diccionario.palabra}{" "}
            <span className="font-sans text-lg font-normal text-gris">{diccionario.tipo}</span>
          </p>
          <blockquote className="mt-3.5 text-lg leading-[1.65] text-texto">
            <Texto>{diccionario.definicion}</Texto>
          </blockquote>
          <figcaption className="mt-2.5 text-right font-manuscrita text-[2.5rem] leading-none">
            {diccionario.firma}
          </figcaption>
          </div>
        </figure>
      </div>
    </section>
  );
}
