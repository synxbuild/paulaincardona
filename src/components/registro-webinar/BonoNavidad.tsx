import { BONO } from "./contenido";
import { Antetitulo, Cinta, Destellos, Hueco, Manuscrita, Texto } from "./ui";

// ⑨ Bono de Navidad
export function BonoNavidad() {
  return (
    <section className="px-6 pb-20 md:pb-24">
      <div className="aparece mx-auto grid max-w-[1040px] items-center gap-10 rounded-[20px] border border-tinta p-7 md:grid-cols-[minmax(0,20rem)_1fr] md:px-8 md:py-14">
        <div className="relative -rotate-2">
          <Cinta className="-top-3 left-6 -rotate-6" />
          <Hueco etiqueta={BONO.mockup} className="aspect-square w-full rounded-[14px]" />
          <Destellos className="-bottom-8 -right-8" />
        </div>
        <div>
          <Antetitulo>{BONO.antetitulo}</Antetitulo>
          <h2 className="mb-2 mt-2.5 font-display text-[2.5rem] font-black leading-none md:text-[3.25rem]">
            <Texto>{BONO.titulo}</Texto>
          </h2>
          <Manuscrita className="mb-3">{BONO.subtitulo}</Manuscrita>
          <p className="text-[17px] leading-relaxed text-[#3a3530]">
            <Texto>{BONO.texto}</Texto>
          </p>
        </div>
      </div>
    </section>
  );
}
