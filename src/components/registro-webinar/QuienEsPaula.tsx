import { PAULA } from "./contenido";
import { Tv } from "lucide-react";
import {
  Antetitulo,
  Cinta,
  Destello,
  Destellos,
  Foto,
  Manuscrita,
  Polaroid,
  Seccion,
  Texto,
} from "./ui";
import { FOTOS } from "./fotos";

// ⑩ Quién es Paula
export function QuienEsPaula() {
  return (
    <Seccion className="pt-0 md:pt-0">
      <div className="grid items-center gap-14 md:grid-cols-[1fr_minmax(0,27rem)]">
        {/* En el celu el orden es: texto → fotos de Paula → números y recorte de la TV.
            En compu el texto, los números y la TV van juntos a la izquierda y las fotos a la derecha. */}
        <div className="contents min-w-0 md:block">
          <div className="aparece order-1 min-w-0">
            <Antetitulo>{PAULA.antetitulo}</Antetitulo>
            <h2 className="mb-1 mt-2.5 font-display text-[2.75rem] font-black leading-none md:text-7xl">
              {PAULA.titulo}
            </h2>
            <Manuscrita className="mb-5">{PAULA.subtitulo}</Manuscrita>
            <div className="space-y-4 text-[17px] leading-[1.7] text-[#3a3530]">
              {PAULA.historia.map((parrafo, i) => (
                <p key={i}>
                  <Texto>{parrafo}</Texto>
                </p>
              ))}
            </div>
          </div>

          <div className="aparece order-3 min-w-0">
            <dl className="grid grid-cols-2 gap-4 md:mt-8 md:flex md:flex-wrap md:gap-10">
              {PAULA.numeros.map((n) => (
                <div key={n.texto} className="flex flex-col-reverse">
                  <dt className="text-sm uppercase tracking-[0.08em] text-gris">
                    {n.texto}
                  </dt>
                  <dd className="font-display text-[2.2rem] font-black leading-tight sm:text-5xl">
                    {n.valor}
                  </dd>
                </div>
              ))}
            </dl>
            <figure className="group relative mx-auto mt-10 w-[280px] -rotate-3 md:mx-0 md:mt-9 bg-[#fbf8f3] p-2.5 pb-3 shadow-[0_10px_24px_rgba(42,38,34,0.16)] transition-[rotate] duration-500 hover:rotate-0">
              <Cinta className="-top-3 left-1/2 -translate-x-1/2 rotate-3" />
              <Foto
                foto={FOTOS.tv}
                sizes="280px"
                posicion="50% 30%"
                className="aspect-[4/3] w-full"
              />
              <figcaption className="mt-2.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-gris">
                <Tv aria-hidden className="h-3.5 w-3.5" strokeWidth={1.8} />
                {PAULA.recorteTV}
              </figcaption>
            </figure>
          </div>
        </div>

        <div className="relative order-2 mx-auto mb-10 aspect-[3/4] w-[86%] max-w-[27rem] md:mb-0 md:w-full">
          <div
            aria-hidden
            className="absolute inset-0 -translate-x-3 translate-y-3 rounded-t-full border border-tinta md:-translate-x-4 md:translate-y-4"
          />
          <Foto
            foto={FOTOS.mar}
            sizes="(min-width: 768px) 432px, 86vw"
            posicion="40% 40%"
            className="h-full w-full rounded-t-full"
          />
          <Polaroid
            foto={FOTOS.camisa}
            sizes="(min-width: 768px) 176px, 36vw"
            posicion="50% 20%"
            className="flota absolute -bottom-10 -left-6 w-[40%] -rotate-[8deg] md:-left-12"
          />
          <Destellos className="-right-4 -top-6 md:-right-10" />
          <Destello className="absolute -right-3 bottom-[22%] h-6 w-6" />
        </div>
      </div>
    </Seccion>
  );
}
