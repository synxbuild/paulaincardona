import { Hand, HeartHandshake, Hourglass } from "lucide-react";
import { NUEVA_FORMA } from "./contenido";
import { Antetitulo, BordeRasgado, Cinta, Constelacion, Destello, Destellos, FasesLunares, Manuscrita, Texto, cantoRasgado } from "./ui";

// ④ La nueva forma de manifestar (fondo oscuro)
export function NuevaForma() {
  const { diccionario } = NUEVA_FORMA;
  return (
    <section className="relative my-5 bg-oscuro px-6 py-24 text-crema md:my-8 md:py-28">
      <BordeRasgado lado="arriba" color="var(--color-oscuro)" semilla={11} />
      <BordeRasgado lado="abajo" color="var(--color-oscuro)" semilla={29} />
      <Destellos className="left-[6%] top-16 hidden md:block" />
      <Destello className="absolute right-[8%] top-[38%] hidden h-10 w-10 md:block" />
      <Constelacion className="absolute right-[5%] top-12 hidden w-56 text-[#8a8178] md:block" />
      <div className="relative mx-auto max-w-[1100px] text-center">
        <FasesLunares className="mb-8 text-crema/80" />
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
              style={{ top: `${92 + i * 18}px` }}
              className="rounded-2xl border border-[#6b6560] bg-oscuro p-7 shadow-[0_-10px_30px_rgba(0,0,0,0.35)] transition-colors duration-500 hover:border-crema/70 max-md:sticky md:shadow-none"
            >
              <span className="flex items-center justify-between text-xs font-semibold tracking-[0.2em] text-linea">
                {c.numero}
                <Icono aria-hidden className="h-6 w-6 text-crema/80" strokeWidth={1.4} />
              </span>
              <h3 className="mb-3 mt-2.5 font-display text-[1.875rem] font-black leading-tight">
                <Texto>{c.titulo}</Texto>
              </h3>
              <p className="leading-relaxed text-arena">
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
          <blockquote className="mt-3.5 text-lg leading-[1.65] text-[#3a3530]">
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
