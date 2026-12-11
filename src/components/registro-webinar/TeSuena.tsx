import { TE_SUENA } from "./contenido";
import { Bajada, Constelacion, Destellos, Estrella, Seccion, Texto } from "./ui";

// ③ ¿Te suena? (identificación). Sin foto: el título centrado y los dolores en una columna angosta, fácil de leer.
export function TeSuena() {
  return (
    <Seccion>
      <div className="relative mx-auto max-w-[44rem]">
        <Destellos className="-right-2 -top-6 hidden sm:block md:-right-16" />
        <Constelacion className="absolute -left-24 top-2 hidden w-36 text-acento lg:block" />

        <div className="aparece text-center">
          <h2 className="titulo">{TE_SUENA.titulo}</h2>
          <Bajada className="mt-2 text-acento">
            <Texto>{TE_SUENA.subtitulo}</Texto>
          </Bajada>
        </div>

        <ul className="aparece mt-8">
          {TE_SUENA.dolores.map((dolor, i) => (
            <li key={i} className="flex items-start gap-3.5 border-b border-linea py-3.5 text-lg leading-normal text-texto">
              <Estrella className="mt-1 text-acento" />
              <span>
                <Texto>{dolor}</Texto>
              </span>
            </li>
          ))}
        </ul>

        <p className="aparece mt-8 text-center font-display text-2xl font-semibold leading-snug">
          <Texto>{TE_SUENA.remate}</Texto>
        </p>
      </div>
    </Seccion>
  );
}
