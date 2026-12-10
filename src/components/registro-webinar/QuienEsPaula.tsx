import { PAULA } from "./contenido";
import { Antetitulo, Hueco, Manuscrita, Seccion, Texto } from "./ui";

// ⑩ Quién es Paula
export function QuienEsPaula() {
  return (
    <Seccion className="bg-papel">
      <div className="grid items-center gap-14 md:grid-cols-[1fr_22rem]">
        <div>
          <Antetitulo>{PAULA.antetitulo}</Antetitulo>
          <h2 className="mt-3 font-display text-5xl font-black md:text-6xl">{PAULA.titulo}</h2>
          <Manuscrita className="mt-1 -rotate-2">{PAULA.subtitulo}</Manuscrita>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-tinta/80">
            {PAULA.historia.map((parrafo, i) => (
              <p key={i}>
                <Texto>{parrafo}</Texto>
              </p>
            ))}
          </div>
          <dl className="mt-10 flex gap-10">
            {PAULA.numeros.map((n) => (
              <div key={n.texto}>
                <dt className="sr-only">{n.texto}</dt>
                <dd className="font-display text-4xl font-black text-acento md:text-5xl">{n.valor}</dd>
                <dd className="text-sm uppercase tracking-[0.2em] text-tinta/60">{n.texto}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-[22rem]">
          <Hueco etiqueta={PAULA.foto} className="aspect-[3/4] w-full rounded-t-full" />
          <div className="absolute -bottom-8 -left-4 w-44 rotate-[-4deg] bg-papel shadow-xl md:-left-12">
            <Hueco etiqueta={PAULA.recorteTV} className="aspect-video w-full" />
          </div>
        </div>
      </div>
    </Seccion>
  );
}
