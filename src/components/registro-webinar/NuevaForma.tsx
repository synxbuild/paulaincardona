import { NUEVA_FORMA } from "./contenido";
import { Antetitulo, Seccion, Texto } from "./ui";

// ④ La nueva forma de manifestar (fondo oscuro)
export function NuevaForma() {
  const { diccionario } = NUEVA_FORMA;
  return (
    <Seccion className="bg-oscuro text-crema">
      <div className="text-center">
        <Antetitulo className="text-dorado">{NUEVA_FORMA.antetitulo}</Antetitulo>
        <p className="mx-auto mt-5 max-w-3xl font-display text-3xl leading-tight md:text-5xl">
          <Texto>{NUEVA_FORMA.frase}</Texto>
        </p>
      </div>

      <ol className="mt-16 grid gap-6 md:grid-cols-3">
        {NUEVA_FORMA.conceptos.map((c) => (
          <li key={c.numero} className="rounded-3xl border border-crema/15 bg-crema/5 p-7">
            <span className="font-display text-5xl font-black text-dorado">{c.numero}</span>
            <h3 className="mt-4 font-display text-2xl font-bold">
              <Texto>{c.titulo}</Texto>
            </h3>
            <p className="mt-2 text-crema/75">
              <Texto>{c.texto}</Texto>
            </p>
          </li>
        ))}
      </ol>

      <div className="mx-auto mt-16 max-w-2xl text-center">
        <p className="font-manuscrita text-3xl text-dorado md:text-4xl">{NUEVA_FORMA.apunta}</p>
        <p className="mt-3 font-display text-2xl italic md:text-3xl">
          <Texto>{NUEVA_FORMA.fraseParaRecordar}</Texto>
        </p>
      </div>

      {/* Tarjeta de diccionario */}
      <figure className="mx-auto mt-16 max-w-xl -rotate-1 rounded-sm bg-papel p-8 text-tinta shadow-2xl md:p-10">
        <p className="font-display text-4xl font-bold md:text-5xl">
          {diccionario.palabra} <span className="text-xl font-normal italic text-tinta/60">{diccionario.tipo}</span>
        </p>
        <hr className="my-5 border-tinta/15" />
        <blockquote className="font-display text-lg leading-relaxed md:text-xl">
          <Texto>{diccionario.definicion}</Texto>
        </blockquote>
        <figcaption className="mt-5 text-right font-manuscrita text-2xl text-acento">
          {diccionario.firma}
        </figcaption>
      </figure>
    </Seccion>
  );
}
