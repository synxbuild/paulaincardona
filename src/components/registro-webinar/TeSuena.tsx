import { TE_SUENA } from "./contenido";
import { Estrella, Hueco, Manuscrita, Seccion, Texto } from "./ui";

// ③ ¿Te suena? (identificación)
export function TeSuena() {
  return (
    <Seccion>
      <div className="grid items-center gap-14 md:grid-cols-[minmax(0,24rem)_1fr]">
        <Hueco
          etiqueta="Foto de Paula (blanco y negro)"
          className="mx-auto aspect-[3/4] w-full max-w-[26rem] rounded-[50%] grayscale"
        />
        <div className="min-w-0">
          <h2 className="font-display text-[2.75rem] font-black leading-none md:text-7xl">{TE_SUENA.titulo}</h2>
          <Manuscrita className="mb-6 mt-3">
            <Texto>{TE_SUENA.subtitulo}</Texto>
          </Manuscrita>
          <ul>
            {TE_SUENA.dolores.map((dolor, i) => (
              <li key={i} className="flex items-start gap-3.5 border-b border-linea py-3.5 text-lg leading-normal text-[#3a3530]">
                <Estrella className="mt-1" />
                <span>
                  <Texto>{dolor}</Texto>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-7 font-display text-2xl font-semibold leading-snug">
            <Texto>{TE_SUENA.remate}</Texto>
          </p>
        </div>
      </div>
    </Seccion>
  );
}
