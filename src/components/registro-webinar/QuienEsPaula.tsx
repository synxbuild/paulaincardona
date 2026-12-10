import { PAULA } from "./contenido";
import { Antetitulo, Cinta, Destello, Destellos, Foto, Hueco, Manuscrita, Polaroid, Seccion, Texto } from "./ui";
import { FOTOS } from "./fotos";

// ⑩ Quién es Paula
export function QuienEsPaula() {
  return (
    <Seccion className="pt-0 md:pt-0">
      <div className="grid items-center gap-14 md:grid-cols-[1fr_minmax(0,27rem)]">
        <div className="aparece min-w-0">
          <Antetitulo>{PAULA.antetitulo}</Antetitulo>
          <h2 className="mb-1 mt-2.5 font-display text-[2.75rem] font-black leading-none md:text-7xl">{PAULA.titulo}</h2>
          <Manuscrita className="mb-5">{PAULA.subtitulo}</Manuscrita>
          <div className="space-y-4 text-[17px] leading-[1.7] text-[#3a3530]">
            {PAULA.historia.map((parrafo, i) => (
              <p key={i}>
                <Texto>{parrafo}</Texto>
              </p>
            ))}
          </div>
          <dl className="mt-8 flex flex-wrap gap-10">
            {PAULA.numeros.map((n) => (
              <div key={n.texto} className="flex flex-col-reverse">
                <dt className="text-sm uppercase tracking-[0.08em] text-gris">{n.texto}</dt>
                <dd className="font-display text-5xl font-black">{n.valor}</dd>
              </div>
            ))}
          </dl>
          <div className="relative mt-9 w-[260px] -rotate-3">
            <Cinta className="-top-3 left-1/2 -translate-x-1/2 rotate-3" />
            <Hueco etiqueta={PAULA.recorteTV} className="aspect-[4/3] w-full text-[13px] grayscale" />
          </div>
        </div>

        <div className="relative mx-auto mb-10 aspect-[3/4] w-[86%] max-w-[27rem] md:mb-0 md:w-full">
          <div aria-hidden className="absolute inset-0 -translate-x-3 translate-y-3 rounded-t-full border border-tinta md:-translate-x-4 md:translate-y-4" />
          <Foto foto={FOTOS.mar} sizes="(min-width: 768px) 432px, 86vw" posicion="40% 40%" className="h-full w-full rounded-t-full" />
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
