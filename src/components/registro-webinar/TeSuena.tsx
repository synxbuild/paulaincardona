import { TE_SUENA } from "./contenido";
import { Estrella, Hueco, Manuscrita, Seccion, Texto } from "./ui";

// ③ ¿Te suena? (identificación)
export function TeSuena() {
  return (
    <Seccion className="bg-papel">
      <div className="grid items-center gap-12 md:grid-cols-[18rem_1fr]">
        <Hueco
          etiqueta="Foto de Paula en blanco y negro"
          className="mx-auto h-80 w-60 rounded-[50%] grayscale"
        />
        <div>
          <h2 className="font-display text-5xl font-black md:text-6xl">{TE_SUENA.titulo}</h2>
          <Manuscrita className="mt-1 -rotate-2">
            <Texto>{TE_SUENA.subtitulo}</Texto>
          </Manuscrita>
          <ul className="mt-8 space-y-4">
            {TE_SUENA.dolores.map((dolor, i) => (
              <li key={i} className="flex items-start gap-3 text-lg">
                <Estrella className="mt-1 text-acento" />
                <span>
                  <Texto>{dolor}</Texto>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-10 border-l-4 border-acento pl-5 font-display text-2xl italic md:text-3xl">
            <Texto>{TE_SUENA.remate}</Texto>
          </p>
        </div>
      </div>
    </Seccion>
  );
}
