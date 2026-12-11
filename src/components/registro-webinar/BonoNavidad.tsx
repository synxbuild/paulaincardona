import { Gift } from "lucide-react";
import { BONO } from "./contenido";
import { Antetitulo, Destello, Destellos, Manuscrita, Texto } from "./ui";

// ⑨ Bono de Navidad: un regalo sorpresa, sellado hasta el directo
export function BonoNavidad() {
  return (
    <section className="px-6 pb-20 md:pb-24">
      <div className="aparece relative mx-auto grid max-w-[1040px] items-center gap-10 overflow-hidden rounded-[20px] bg-acento grano p-7 text-crema md:grid-cols-[minmax(0,24rem)_1fr] md:gap-14 md:px-12 md:py-16">
        <Destellos className="bottom-4 right-4 text-crema/80 md:bottom-auto md:right-6 md:top-6" />
        <Destello className="titila absolute bottom-8 left-[45%] hidden h-5 w-5 text-crema/70 md:block" />

        <Sobre />

        <div className="relative">
          <Antetitulo claro className="text-crema/80!">{BONO.antetitulo}</Antetitulo>
          <h2 className="titulo mb-1 mt-2.5">
            <Texto>{BONO.titulo}</Texto>
          </h2>
          <Manuscrita className="mb-4 text-crema/90">{BONO.subtitulo}</Manuscrita>
          <p className="text-[17px] leading-relaxed text-papel/85">
            <Texto>{BONO.texto}</Texto>
          </p>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-crema/40 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em]">
            <Gift aria-hidden className="h-4 w-4" strokeWidth={1.6} />
            {BONO.revela}
          </p>
        </div>
      </div>
    </section>
  );
}

/** Sobre cerrado con sello de lacre y una etiqueta colgando: se mece despacio y se levanta al pasar el mouse. */
function Sobre() {
  return (
    <div className="group relative mx-auto w-full max-w-[22rem] transition-[translate] duration-700 hover:-translate-y-2">
      <span
        aria-hidden
        className="titila absolute -left-1 -top-6 z-10 font-manuscrita text-[4.5rem] leading-none text-crema/90 [animation-delay:-2s]"
      >
        ?
      </span>
      <svg
        viewBox="0 0 320 250"
        role="img"
        aria-label="Sobre cerrado con un sello de lacre: el regalo es sorpresa"
        className="mece w-full drop-shadow-[0_18px_30px_rgba(0,0,0,0.45)]"
      >
        {/* cuerpo del sobre */}
        <rect x="16" y="56" width="288" height="176" rx="6" fill="var(--color-crema)" />
        <path d="M16 232 L142 140 M304 232 L178 140" stroke="var(--color-linea)" strokeWidth="1.4" fill="none" />
        {/* solapa cerrada */}
        <path d="M16 62 Q16 56 22 56 L298 56 Q304 56 304 62 L170 156 Q160 163 150 156 Z" fill="var(--color-piedra)" stroke="var(--color-linea)" strokeWidth="1.4" />
        {/* hilo y etiqueta */}
        <path d="M293 85 C 306 62, 308 40, 302 8" stroke="var(--color-adorno)" strokeWidth="1.2" fill="none" />
        <g className="origin-[293px_85px] transition-transform duration-700 group-hover:rotate-[-5deg]">
          <g transform="rotate(8 232 84)">
            <path d="M166 66 L290 66 L304 84 L290 102 L166 102 Z" fill="var(--color-papel)" stroke="var(--color-linea)" strokeWidth="1.2" />
            <circle cx="294" cy="84" r="2.6" fill="var(--color-adorno)" />
            <text x="174" y="88" fontSize="9" fontWeight="600" letterSpacing="0.5" fill="var(--color-tinta)" style={{ fontFamily: "var(--font-cuerpo)" }}>
              NO ABRIR HASTA EL 19
            </text>
          </g>
        </g>
        {/* sello de lacre */}
        <g className="transition-transform duration-700 group-hover:scale-105" style={{ transformOrigin: "160px 152px" }}>
          <path
            d="M160 122 C170 121 176 127 183 129 C189 135 186 142 190 150 C192 159 186 164 183 172 C176 178 169 179 160 182 C151 181 144 178 137 173 C131 166 128 159 129 150 C131 142 131 135 137 129 C144 125 151 122 160 122 Z"
            fill="var(--color-acento)"
          />
          <circle cx="160" cy="152" r="21" fill="none" stroke="#6f82ad" strokeWidth="1.5" />
          <text x="160" y="161" textAnchor="middle" fontSize="27" fill="var(--color-crema)" style={{ fontFamily: "var(--font-mano)" }}>
            P
          </text>
        </g>
      </svg>
    </div>
  );
}
