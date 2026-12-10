import { NUEVA_FORMA } from "./contenido";
import { Antetitulo, Estrella, Manuscrita, Texto } from "./ui";

// ④ La nueva forma de manifestar (fondo oscuro)
export function NuevaForma() {
  const { diccionario } = NUEVA_FORMA;
  return (
    <section className="relative bg-oscuro px-6 py-24 text-crema md:py-28">
      <Estrella className="absolute left-[8%] top-14 hidden h-20 w-20 md:block" />
      <div className="mx-auto max-w-[1100px] text-center">
        <Antetitulo claro className="font-normal">
          {NUEVA_FORMA.antetitulo}
        </Antetitulo>
        <p className="mx-auto mt-6 max-w-[960px] font-display text-4xl font-black leading-[1.05] md:text-[4rem]">
          <Texto>{NUEVA_FORMA.frase}</Texto>
        </p>

        <ol className="mt-14 grid gap-5 text-left md:grid-cols-3">
          {NUEVA_FORMA.conceptos.map((c) => (
            <li key={c.numero} className="rounded-2xl border border-[#6b6560] p-7">
              <span className="text-xs font-semibold tracking-[0.2em] text-linea">{c.numero}</span>
              <h3 className="mb-3 mt-2.5 font-display text-[1.875rem] font-black leading-tight">
                <Texto>{c.titulo}</Texto>
              </h3>
              <p className="leading-relaxed text-arena">
                <Texto>{c.texto}</Texto>
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-16 md:mt-20">
          <Manuscrita className="text-[3rem] md:text-[3.25rem]">{NUEVA_FORMA.apunta}</Manuscrita>
          <p className="mx-auto mt-2 max-w-[820px] font-display text-[1.6rem] font-semibold leading-tight md:text-[2.4rem]">
            «<Texto>{NUEVA_FORMA.fraseParaRecordar}</Texto>»
          </p>
        </div>

        {/* Tarjeta de diccionario */}
        <figure className="mx-auto mt-16 max-w-[760px] rounded-2xl bg-crema p-7 text-left text-tinta md:p-9">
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
        </figure>
      </div>
    </section>
  );
}
