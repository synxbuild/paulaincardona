import { BONO } from "./contenido";
import { Antetitulo, Hueco, Manuscrita, Seccion, Texto } from "./ui";

// ⑨ Bono de Navidad
export function BonoNavidad() {
  return (
    <Seccion>
      <div className="grid items-center gap-10 rounded-[2rem] border-2 border-dashed border-acento/50 bg-papel p-8 md:grid-cols-2 md:p-12">
        <Hueco etiqueta={BONO.mockup} className="aspect-square w-full rounded-2xl" />
        <div>
          <Antetitulo>{BONO.antetitulo}</Antetitulo>
          <h2 className="mt-3 font-display text-4xl font-black md:text-5xl">
            <Texto>{BONO.titulo}</Texto>
          </h2>
          <Manuscrita className="mt-2 -rotate-1">{BONO.subtitulo}</Manuscrita>
          <p className="mt-5 text-lg leading-relaxed text-tinta/80">
            <Texto>{BONO.texto}</Texto>
          </p>
        </div>
      </div>
    </Seccion>
  );
}
