import { TEMARIO } from "./contenido";
import { Antetitulo, Hueco, Seccion, Texto } from "./ui";

// ⑤ Temario
export function Temario() {
  return (
    <Seccion>
      <div className="text-center">
        <Antetitulo>{TEMARIO.antetitulo}</Antetitulo>
        <h2 className="mt-2.5 font-display text-[2.75rem] font-black leading-none md:text-7xl">{TEMARIO.titulo}</h2>
        <p className="mx-auto mt-4 max-w-[640px] text-lg leading-relaxed text-[#3a3530]">
          <Texto>{TEMARIO.bajada}</Texto>
        </p>
      </div>

      <div className="mt-12 grid gap-7 md:grid-cols-2">
        {TEMARIO.dias.map((d, i) => (
          <article key={d.numero} className="rounded-2xl border border-tinta bg-papel p-3.5">
            <div className="flex items-center gap-4 px-2.5 pt-2.5">
              <span className="font-display text-[4.5rem] font-black leading-none">{d.numero}</span>
              <Hueco etiqueta={`Imagen del día ${i + 1}`} className="aspect-video flex-1 rounded-[10px] text-xs" />
            </div>
            <div className="px-2.5 pb-3 pt-5">
              <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-[#5e5852]">{d.dia}</p>
              <h3 className="mt-1.5 font-display text-[2.5rem] font-black leading-tight">{d.titulo}</h3>
              <div className="my-4 h-px bg-tinta" />
              <p className="mb-3.5 text-[17px] leading-relaxed text-[#3a3530]">
                <Texto>{d.texto}</Texto>
              </p>
              <ul>
                {d.bloques.map((b, j) => (
                  <li key={j} className="border-t border-dashed border-[#a89e92] py-2.5 text-[15px] text-[#3a3530]">
                    ◦ <Texto>{b}</Texto>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </Seccion>
  );
}
