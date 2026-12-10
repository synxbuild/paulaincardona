import { Compass, Crown, Feather, FolderX, Footprints, Gem, type LucideIcon } from "lucide-react";
import { TEMARIO } from "./contenido";
import { Antetitulo, Constelacion, Destello, Luna, Seccion, Texto } from "./ui";

// Día 1: archivos de pobreza, lo que se aleja, soltar. Día 2: archivos de riqueza, identidad, rumbo.
const ICONOS_BLOQUES: LucideIcon[][] = [
  [FolderX, Footprints, Feather],
  [Gem, Crown, Compass],
];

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
          <article key={d.numero} className="aparece rounded-2xl border border-tinta bg-papel p-3.5 transition-shadow duration-500 hover:shadow-[0_14px_30px_rgba(42,38,34,0.12)]">
            <div className="flex items-center gap-4 px-2.5 pt-2.5">
              <span className="w-12 shrink-0 text-center font-display text-[3.5rem] font-black leading-none sm:w-16 sm:text-[4.5rem]">{d.numero}</span>
              <Lamina dia={i} />
            </div>
            <div className="px-2.5 pb-3 pt-5">
              <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-[#5e5852]">{d.dia}</p>
              <h3 className="mt-1.5 font-display text-[2.5rem] font-black leading-tight">{d.titulo}</h3>
              <div className="my-4 h-px bg-tinta" />
              <p className="mb-3.5 text-[17px] leading-relaxed text-[#3a3530]">
                <Texto>{d.texto}</Texto>
              </p>
              <ul>
                {d.bloques.map((b, j) => {
                  const Icono = ICONOS_BLOQUES[i][j] ?? Feather;
                  return (
                  <li key={j} className="flex items-center gap-3 border-t border-dashed border-[#a89e92] py-2.5 text-[15px] text-[#3a3530]">
                    <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-tinta/70">
                      <Icono className="h-4 w-4" strokeWidth={1.6} />
                    </span>
                    <span>
                      <Texto>{b}</Texto>
                    </span>
                  </li>
                  );
                })}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </Seccion>
  );
}

/** Lámina de cada día: luna menguante para «Renunciar» (soltar) y luna llena para «Encarnar» (habitar). */
function Lamina({ dia }: { dia: number }) {
  const primero = dia === 0;
  return (
    <div aria-hidden className="relative flex aspect-video flex-1 items-center justify-center overflow-hidden rounded-[10px] bg-oscuro grano text-crema">
      <Constelacion className={`absolute w-[45%] text-[#8a8178] ${primero ? "bottom-2 left-2" : "right-2 top-2 -scale-x-100"}`} />
      <Luna fase={primero ? "menguante" : "llena"} className="h-[58%] w-auto" />
      <Destello className={`absolute h-4 w-4 ${primero ? "right-[18%] top-[18%]" : "bottom-[18%] left-[18%]"}`} />
      <span className="absolute bottom-1.5 right-3 font-manuscrita text-2xl leading-none text-crema/90 sm:text-3xl">
        {primero ? "soltar" : "habitar"}
      </span>
    </div>
  );
}
