import { TE_SUENA } from "./contenido";
import { Bajada, Constelacion, Destellos, Estrella, Foto, Seccion, Texto } from "./ui";
import { FOTOS } from "./fotos";

// ③ ¿Te suena? (identificación)
export function TeSuena() {
  return (
    <Seccion>
      <div className="grid items-center gap-14 md:grid-cols-[minmax(0,19rem)_1fr] lg:grid-cols-[minmax(0,21rem)_1fr] lg:gap-20">
        <div className="relative mx-auto aspect-[4/5] w-[66%] max-w-[18rem] md:w-full md:max-w-none">
          <div aria-hidden className="absolute -inset-3 rounded-[50%] border border-tinta md:-inset-4" />
          <Foto foto={FOTOS.pausa} sizes="(min-width: 1024px) 336px, (min-width: 768px) 304px, 66vw" posicion="58% 6%" className="h-full w-full rounded-[50%]" />
          <Destellos className="-right-6 -top-4 md:-right-10" />
          <Constelacion className="absolute -bottom-6 -left-8 w-32 text-acento md:-left-14 md:w-40" />
        </div>
        <div className="aparece min-w-0">
          <h2 className="titulo">{TE_SUENA.titulo}</h2>
          <Bajada className="mb-6 mt-2 text-acento">
            <Texto>{TE_SUENA.subtitulo}</Texto>
          </Bajada>
          <ul>
            {TE_SUENA.dolores.map((dolor, i) => (
              <li key={i} className="flex items-start gap-3.5 border-b border-linea py-3.5 text-lg leading-normal text-texto">
                <Estrella className="mt-1 text-acento" />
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
