import { LO_QUE_TE_LLEVAS } from "./contenido";
import { Manuscrita, Seccion, Texto } from "./ui";

// ⑥ Lo que te llevás
export function LoQueTeLlevas() {
  return (
    <Seccion className="bg-papel">
      <div className="text-center">
        <h2 className="mx-auto max-w-3xl font-display text-4xl font-black leading-tight md:text-5xl">
          {LO_QUE_TE_LLEVAS.titulo}
        </h2>
        <Manuscrita className="mt-2 rotate-1">{LO_QUE_TE_LLEVAS.subtitulo}</Manuscrita>
      </div>

      <ol className="mt-14 grid gap-10 md:grid-cols-3">
        {LO_QUE_TE_LLEVAS.items.map((item) => (
          <li key={item.numero} className="border-t-2 border-tinta pt-5">
            <span className="font-display text-5xl font-black text-acento">{item.numero}</span>
            <h3 className="mt-3 font-display text-2xl font-bold">
              <Texto>{item.titulo}</Texto>
            </h3>
            <p className="mt-2 text-tinta/75">
              <Texto>{item.texto}</Texto>
            </p>
          </li>
        ))}
      </ol>
    </Seccion>
  );
}
