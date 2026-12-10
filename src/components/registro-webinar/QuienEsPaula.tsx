import { PAULA } from "./contenido";
import { Antetitulo, Hueco, Manuscrita, Seccion, Texto } from "./ui";

// ⑩ Quién es Paula
export function QuienEsPaula() {
  return (
    <Seccion className="pt-0 md:pt-0">
      <div className="grid items-center gap-14 md:grid-cols-[1fr_minmax(0,27rem)]">
        <div className="min-w-0">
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
          <Hueco etiqueta={PAULA.recorteTV} className="mt-7 aspect-[4/3] w-[260px] -rotate-3 text-[13px] grayscale" />
        </div>

        <Hueco
          etiqueta={PAULA.foto}
          className="mx-auto aspect-[3/4] w-full max-w-[27rem] rounded-[220px_220px_16px_16px]"
        />
      </div>
    </Seccion>
  );
}
