import { Eye, Map, Sparkles } from "lucide-react";
import { LO_QUE_TE_LLEVAS } from "./contenido";
import { Antetitulo, Manuscrita, Seccion, Texto } from "./ui";

// ⑥ Lo que te llevas
export function LoQueTeLlevas() {
  return (
    <Seccion className="pt-0 md:pt-0">
      <div className="text-center">
        <Antetitulo>{LO_QUE_TE_LLEVAS.antetitulo}</Antetitulo>
        <h2 className="mx-auto mt-2.5 max-w-[900px] font-display text-[2.1rem] font-black leading-[1.05] md:text-[3.6rem]">
          {LO_QUE_TE_LLEVAS.titulo}
        </h2>
        <Manuscrita className="mt-1">{LO_QUE_TE_LLEVAS.subtitulo}</Manuscrita>
      </div>

      <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-5">
        {LO_QUE_TE_LLEVAS.items.map((item, i) => {
          const Icono = [Eye, Sparkles, Map][i] ?? Sparkles;
          return (
          <li key={item.numero} className="aparece border-t-2 border-tinta px-1 pt-5">
            <span className="flex items-center justify-between font-display text-[3.5rem] font-black leading-none">
              {item.numero}
              <span aria-hidden className="flex h-12 w-12 items-center justify-center rounded-full bg-tinta text-crema">
                <Icono className="h-5 w-5" strokeWidth={1.6} />
              </span>
            </span>
            <h3 className="mb-2.5 mt-3.5 font-display text-[1.375rem] font-semibold">
              <Texto>{item.titulo}</Texto>
            </h3>
            <p className="leading-relaxed text-[#3a3530]">
              <Texto>{item.texto}</Texto>
            </p>
          </li>
          );
        })}
      </ol>
    </Seccion>
  );
}
