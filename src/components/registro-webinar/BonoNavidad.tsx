import { Gift, Snowflake } from "lucide-react";
import { BONO } from "./contenido";
import { Destello, Destellos, Guirnalda, Manuscrita, Nieve, Texto } from "./ui";

// Gold for Christmas lights and the ribbon: the only colour outside the palette, used only in this block.
const DORADO = "#f2d48a";

// ⑨ Bono de Navidad: noche con nieve, guirnalda de luces y un regalo cerrado hasta el directo
export function BonoNavidad() {
  return (
    <section className="px-6 pb-20 md:pb-24">
      <div className="aparece relative mx-auto max-w-[1040px] overflow-hidden rounded-[20px] bg-oscuro text-papel shadow-[0_30px_60px_rgba(28,36,48,0.35)]">
        {/* Resplandor bordó detrás del regalo y un brillo frío arriba a la derecha */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_22%_62%,rgba(150,24,24,0.6),transparent_58%),radial-gradient(ellipse_at_92%_8%,rgba(183,204,227,0.14),transparent_45%)]"
        />
        {/* Luces desenfocadas (bokeh) */}
        <span aria-hidden className="pointer-events-none absolute left-[6%] top-[22%] h-24 w-24 rounded-full bg-[#f2d48a]/15 blur-2xl" />
        <span aria-hidden className="pointer-events-none absolute bottom-[8%] right-[30%] h-28 w-28 rounded-full bg-[#e25c5c]/15 blur-2xl" />
        <span aria-hidden className="pointer-events-none absolute right-[4%] top-[40%] h-20 w-20 rounded-full bg-white/10 blur-2xl" />
        <Nieve semilla={19} />
        <Guirnalda className="absolute inset-x-0 top-0" />
        <Destellos className="bottom-5 right-5 text-papel/70 md:bottom-auto md:right-8 md:top-16" />

        <div className="relative grid items-center gap-10 px-7 pb-10 pt-16 md:grid-cols-[minmax(0,24rem)_1fr] md:gap-14 md:px-12 md:pb-16 md:pt-20">
          <Regalo />

          <div>
            <p
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em]"
              style={{ color: DORADO }}
            >
              <Snowflake aria-hidden className="h-3.5 w-3.5" strokeWidth={2} />
              {BONO.antetitulo}
            </p>
            <h2 className="titulo mb-1 mt-4 text-white">
              <Texto>{BONO.titulo}</Texto>
            </h2>
            <Manuscrita className="mb-4">
              <span style={{ color: DORADO }}>{BONO.subtitulo}</span>
            </Manuscrita>
            <p className="text-[17px] leading-relaxed text-papel/80">
              <Texto>{BONO.texto}</Texto>
            </p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-acento px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-white sm:text-xs sm:tracking-[0.18em] shadow-[0_8px_20px_rgba(114,16,16,0.45)] ring-1 ring-inset ring-white/15">
              <Gift aria-hidden className="h-4 w-4" strokeWidth={1.8} />
              {BONO.revela}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Snow cap on the lid: a row of small scallops along the lower edge. */
function bordeNieve(x0: number, x1: number, y: number) {
  const ondas = 23;
  const paso = (x1 - x0) / ondas;
  let d = `M${x0} ${y} L${x0} ${y - 6} Q${x0} ${y - 14} ${x0 + 8} ${y - 14} L${x1 - 8} ${y - 14} Q${x1} ${y - 14} ${x1} ${y - 6} L${x1} ${y}`;
  for (let i = ondas; i > 0; i--) {
    const a = x0 + i * paso;
    const hondo = i % 2 ? 9 : 6;
    d += ` Q${(a - paso / 2).toFixed(1)} ${y + hondo} ${(a - paso).toFixed(1)} ${y}`;
  }
  return `${d} Z`;
}

/** Wrapped Christmas gift: red box, gold ribbon and bow, snow on the lid and a "don't open" tag. Floats gently. */
function Regalo() {
  return (
    <div className="group relative mx-auto w-full max-w-[22rem] transition-[translate] duration-700 hover:-translate-y-2">
      <Destello className="titila absolute -left-2 top-2 z-10 h-7 w-7 [animation-delay:-2s]" />
      <svg
        viewBox="0 0 320 290"
        role="img"
        aria-label="Regalo de Navidad envuelto con moño dorado: es sorpresa hasta el directo"
        className="mece w-full drop-shadow-[0_22px_34px_rgba(0,0,0,0.5)]"
      >
        <defs>
          <linearGradient id="regalo-caja" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#a52222" />
            <stop offset="1" stopColor="#5a0b0b" />
          </linearGradient>
          <linearGradient id="regalo-tapa" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#bb2b2b" />
            <stop offset="1" stopColor="#7c1212" />
          </linearGradient>
          <linearGradient id="regalo-cinta" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#b88a3c" />
            <stop offset="0.5" stopColor="#f7dfa0" />
            <stop offset="1" stopColor="#b88a3c" />
          </linearGradient>
          <linearGradient id="regalo-lazo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f7dfa0" />
            <stop offset="1" stopColor="#c4964a" />
          </linearGradient>
        </defs>

        {/* sombra en el piso */}
        <ellipse cx="160" cy="278" rx="120" ry="9" fill="black" opacity="0.35" />

        {/* caja */}
        <rect x="58" y="140" width="204" height="132" rx="6" fill="url(#regalo-caja)" />
        <rect x="58" y="140" width="204" height="10" fill="black" opacity="0.2" />
        <rect x="146" y="140" width="28" height="132" fill="url(#regalo-cinta)" />
        {/* puntitos de nieve sobre el papel */}
        {[
          [84, 176], [112, 214], [92, 248], [212, 172], [236, 210], [204, 246], [128, 178], [228, 252],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.2" fill="white" opacity="0.18" />
        ))}

        {/* tapa con nieve */}
        <rect x="44" y="104" width="232" height="42" rx="6" fill="url(#regalo-tapa)" />
        <rect x="146" y="104" width="28" height="42" fill="url(#regalo-cinta)" />
        <path d={bordeNieve(44, 276, 112)} fill="#f4f6f3" />

        {/* moño */}
        <g className="origin-[160px_104px] transition-transform duration-700 group-hover:scale-105">
          <path d="M160 104 C 132 62, 82 64, 95 93 C 103 112, 138 110, 160 104 Z" fill="url(#regalo-lazo)" />
          <path d="M160 104 C 188 62, 238 64, 225 93 C 217 112, 182 110, 160 104 Z" fill="url(#regalo-lazo)" />
          <path d="M156 103 C 138 82, 112 80, 112 92 C 114 100, 138 104, 156 103 Z" fill="#b88a3c" opacity="0.55" />
          <path d="M164 103 C 182 82, 208 80, 208 92 C 206 100, 182 104, 164 103 Z" fill="#b88a3c" opacity="0.55" />
          <path d="M154 108 C 146 126, 134 140, 120 154 L 137 153 L 142 166 C 152 148, 158 128, 160 110 Z" fill="url(#regalo-lazo)" />
          <path d="M166 108 C 174 126, 186 140, 200 154 L 183 153 L 178 166 C 168 148, 162 128, 160 110 Z" fill="url(#regalo-lazo)" />
          <rect x="147" y="92" width="26" height="22" rx="8" fill="url(#regalo-cinta)" />
        </g>

        {/* etiqueta colgando del moño */}
        <path d="M150 106 C 142 114, 135 128, 133 143" stroke="#f4f6f3" strokeWidth="1.2" fill="none" />
        <g className="origin-[133px_143px] transition-transform duration-700 group-hover:rotate-[4deg]">
          <g transform="translate(6 150) rotate(-10)">
            <path d="M0 0 L120 0 L134 16 L120 32 L0 32 Z" fill="#f4f6f3" />
            <circle cx="125" cy="16" r="2.6" fill="#8da1b9" />
            <text x="9" y="20.5" fontSize="9" fontWeight="700" letterSpacing="0.4" fill="var(--color-acento)" style={{ fontFamily: "var(--font-cuerpo)" }}>
              {BONO.etiqueta.toUpperCase()}
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
}
