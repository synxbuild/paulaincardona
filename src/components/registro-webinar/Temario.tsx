import { Compass, Crown, Feather, FolderX, Footprints, Gem, type LucideIcon } from "lucide-react";
import { TEMARIO } from "./contenido";
import { Antetitulo, Constelacion, Destello, Luna, Seccion, Texto } from "./ui";

// Lo que sueltas: archivos de pobreza, lo que se aleja, soltar. Lo que encarnas: archivos de riqueza, identidad, rumbo.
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
        <h2 className="titulo mt-2.5">{TEMARIO.titulo}</h2>
        <p className="mx-auto mt-4 max-w-[640px] text-lg leading-relaxed text-texto">
          <Texto>{TEMARIO.bajada}</Texto>
        </p>
      </div>

      <div className="mt-12 grid gap-7 md:grid-cols-2">
        {TEMARIO.dias.map((d, i) => (
          <article key={d.numero} className="aparece rounded-2xl border border-tinta bg-papel p-3.5 transition-shadow duration-500 hover:shadow-[0_14px_30px_rgba(28,36,48,0.12)]">
            <div className="flex items-center gap-4 px-2.5 pt-2.5">
              <span className="w-12 shrink-0 text-center font-display text-[3.5rem] font-black leading-none sm:w-16 sm:text-[4.5rem]">{d.numero}</span>
              <Lamina dia={i} />
            </div>
            <div className="px-2.5 pb-3 pt-5">
              <p className="text-[13px] font-semibold uppercase tracking-[0.2em] text-acento">{d.etiqueta}</p>
              <h3 className="mt-1.5 font-display text-[2.5rem] font-black leading-tight">{d.titulo}</h3>
              <div className="my-4 h-px bg-tinta" />
              <p className="mb-3.5 text-[17px] leading-relaxed text-texto">
                <Texto>{d.texto}</Texto>
              </p>
              <ul>
                {d.bloques.map((b, j) => {
                  const Icono = ICONOS_BLOQUES[i][j] ?? Feather;
                  return (
                  <li key={j} className="flex items-center gap-3 border-t border-dashed border-adorno py-2.5 text-[15px] text-texto">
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

// Particles around the moon. «Soltar»: they start at the moon and drift away.
// «Habitar»: they start far away (--dx/--dy) and arrive at the moon.
const PARTICULAS = [
  { x: "56%", y: "38%", dx: "-70px", dy: "-30px", demora: "0s" },
  { x: "44%", y: "60%", dx: "60px", dy: "34px", demora: "-1.3s" },
  { x: "61%", y: "60%", dx: "-58px", dy: "40px", demora: "-2.6s" },
  { x: "47%", y: "35%", dx: "64px", dy: "-36px", demora: "-3.9s" },
  { x: "53%", y: "52%", dx: "-80px", dy: "6px", demora: "-5.2s" },
];

/** Lámina de cada día: luna menguante para «Renunciar» (soltar) y luna llena para «Encarnar» (habitar). */
function Lamina({ dia }: { dia: number }) {
  const primero = dia === 0;
  return (
    <div aria-hidden className="relative flex aspect-video flex-1 items-center justify-center overflow-hidden rounded-[10px] bg-oscuro grano text-crema">
      <Constelacion animada className={`absolute w-[45%] text-acero ${primero ? "bottom-2 left-2" : "right-2 top-2 -scale-x-100"}`} />

      {/* Halo que respira detrás de la luna */}
      <span className="respira absolute h-[62%] aspect-square rounded-full bg-cielo/25 blur-xl" />
      <Luna animada fase={primero ? "menguante" : "llena"} className="relative h-[58%] w-auto" />

      {PARTICULAS.map((p, i) => (
        <span
          key={i}
          className={`absolute h-[3px] w-[3px] rounded-full bg-crema opacity-0 ${primero ? "suelta" : "llega"}`}
          style={{ left: p.x, top: p.y, animationDelay: p.demora, ["--dx" as string]: p.dx, ["--dy" as string]: p.dy }}
        />
      ))}

      <Destello className={`titila absolute h-4 w-4 ${primero ? "right-[18%] top-[18%]" : "bottom-[18%] left-[18%]"}`} />
      <span className="absolute bottom-1.5 right-3 font-manuscrita text-2xl leading-none text-crema/90 sm:text-3xl">
        {primero ? "soltar" : "habitar"}
      </span>
    </div>
  );
}
