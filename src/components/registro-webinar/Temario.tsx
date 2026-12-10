import { TEMARIO } from "./contenido";
import { Antetitulo, Seccion, Texto } from "./ui";

// ⑤ Temario
export function Temario() {
  return (
    <Seccion>
      <div className="text-center">
        <Antetitulo>{TEMARIO.antetitulo}</Antetitulo>
        <h2 className="mt-3 font-display text-5xl font-black md:text-6xl">{TEMARIO.titulo}</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-tinta/75">
          <Texto>{TEMARIO.bajada}</Texto>
        </p>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-2">
        {TEMARIO.dias.map((d) => (
          <article key={d.numero} className="relative overflow-hidden rounded-3xl border border-tinta/15 bg-papel p-8 shadow-sm">
            <span className="pointer-events-none absolute -right-2 -top-6 font-display text-[9rem] font-black leading-none text-acento/10">
              {d.numero}
            </span>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-acento">{d.dia}</p>
            <h3 className="mt-3 font-display text-4xl font-black">{d.titulo}</h3>
            <p className="mt-3 text-tinta/80">
              <Texto>{d.texto}</Texto>
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {d.bloques.map((b, i) => (
                <li key={i} className="rounded-full bg-crema px-3 py-1 text-sm">
                  <Texto>{b}</Texto>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Seccion>
  );
}
