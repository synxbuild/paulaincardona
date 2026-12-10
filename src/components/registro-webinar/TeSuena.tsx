import { TE_SUENA } from "./contenido";
import { Constelacion, Destellos, Estrella, Foto, Manuscrita, Seccion, Texto } from "./ui";
import { FOTOS } from "./fotos";

// ③ ¿Te suena? (identificación)
export function TeSuena() {
  return (
    <Seccion>
      <div className="grid items-center gap-14 md:grid-cols-[minmax(0,24rem)_1fr]">
        <div className="relative mx-auto aspect-[3/4] w-[78%] max-w-[26rem] md:w-full">
          <div aria-hidden className="absolute -inset-3 rounded-[50%] border border-tinta md:-inset-4" />
          <Foto foto={FOTOS.pausa} sizes="(min-width: 768px) 384px, 78vw" posicion="60% 30%" className="h-full w-full rounded-[50%]" />
          <Destellos className="-right-6 -top-4 md:-right-10" />
          <Constelacion className="absolute -bottom-6 -left-8 w-32 text-gris md:-left-14 md:w-40" />
        </div>
        <div className="aparece min-w-0">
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
