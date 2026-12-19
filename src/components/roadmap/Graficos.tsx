import type { ReactNode } from "react";
import type { NivelId } from "./perfiles";

// Drawings of the roadmap. One rule for all of them, so the page reads as one document:
// thin navy lines on paper, burgundy only for what is HERS, sky blue only as a soft fill,
// small spaced capitals for labels and Cormorant italic for the notes in the margin.

const TINTA = "var(--color-tinta)";
const GRIS = "var(--color-gris)";
const CIELO = "var(--color-cielo)";

const ETIQUETA = "text-[11px] font-semibold uppercase tracking-[0.22em]";

/**
 * A chapter's header, the same everywhere: number and label on one line, then the title.
 * In the title, what goes between *asterisks* shows in burgundy.
 */
export function Cabecera({ numero, antetitulo, titulo, claro = false }: { numero: string; antetitulo: string; titulo: string; claro?: boolean }) {
  return (
    <header className="text-center">
      <p className={`text-[11px] font-semibold uppercase tracking-[0.3em] ${claro ? "text-cielo" : "text-acento"}`}>
        {numero} · {antetitulo}
      </p>
      <h2 className="mx-auto mt-3 max-w-[34rem] text-balance">
        <DosTonos texto={titulo} claro={claro} />
      </h2>
      <span aria-hidden className="mx-auto mt-4 block h-px w-14 bg-acento/70" />
    </header>
  );
}

/** «Tu vieja identidad *es adictiva*» → the part between asterisks in the accent color. */
export function DosTonos({ texto, claro = false }: { texto: string; claro?: boolean }) {
  return (
    <>
      {texto.split("*").map((p, i) =>
        i % 2 ? (
          <span key={i} className={claro ? "text-[#f7d98a]" : "text-acento"}>
            {p}
          </span>
        ) : (
          p
        ),
      )}
    </>
  );
}

/** The key idea of a chapter, findable at a glance: a thin frame with a burgundy edge. */
export function Clave({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
  return (
    <div className="relative rounded-[10px] border border-acento/60 bg-[#fbfcfa] py-4 pl-5 pr-4">
      <span aria-hidden className="absolute inset-y-3 left-0 w-[3px] rounded-full bg-acento" />
      <p className={`${ETIQUETA} text-acento`}>{etiqueta}</p>
      <div className="mt-1.5 font-bajada text-[1.15rem] italic leading-relaxed text-tinta">{children}</div>
    </div>
  );
}

/** A drawing in its frame: a faint grid, like squared paper, and a caption in the margin. */
function Lamina({ children, nota, titulo }: { children: ReactNode; nota?: string; titulo?: string }) {
  return (
    <figure className="tarjeta relative mx-auto max-w-[30rem] overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.55]"
        style={{
          backgroundImage: "linear-gradient(var(--color-linea) 1px, transparent 1px), linear-gradient(90deg, var(--color-linea) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 85%)",
        }}
      />
      <div className="relative px-4 pb-3 pt-3.5 sm:px-5">
        {titulo && <p className={`${ETIQUETA} text-acento`}>{titulo}</p>}
        {children}
        {nota && <figcaption className="mt-2 text-center font-bajada text-[1.05rem] italic leading-snug text-gris">{nota}</figcaption>}
      </div>
    </figure>
  );
}

/** How her energy moves today, by level, against what the training aims for. A drawing, no numbers. */
const PATRONES: Record<NivelId, { d: string; titulo: string; nota: string }> = {
  hacer: {
    d: "M14 128 L42 128 C48 128 50 62 56 62 C62 62 64 128 72 128 L110 128 C116 128 118 58 124 58 C130 58 132 128 140 128 L178 128 C184 128 186 60 192 60 C198 60 200 128 208 128 L246 128 C252 128 254 56 260 56 C266 56 268 128 276 128 L326 128",
    titulo: "Picos que se apagan",
    nota: "cada técnica nueva te da un pico de energía, pero no se vuelve frecuencia",
  },
  sentir: {
    d: "M14 96 C34 50 52 50 72 96 S110 142 130 96 S168 50 188 96 S226 142 246 96 S284 50 304 96 L326 112",
    titulo: "Visitás, pero no habitás",
    nota: "momentos de confianza en una vida de escasez",
  },
  ser: {
    d: "M14 128 C44 128 52 62 84 60 L118 60 C140 60 148 112 170 114 C192 116 200 58 232 56 L262 56 C284 56 292 108 314 110 L326 110",
    titulo: "Llegás, y te cuesta sostenerlo",
    nota: "alcanzás lo que querías y volvés a lo conocido",
  },
};

export function Frecuencia({ nivel }: { nivel: NivelId }) {
  const p = PATRONES[nivel];
  return (
    <Lamina titulo="Así se mueve tu energía hoy">
      <p className="mt-1 font-display text-base font-black leading-tight text-tinta">{p.titulo}</p>
      <svg viewBox="0 0 340 168" className="mx-auto mt-1 block w-full max-w-[22rem]" role="img" aria-label={`${p.titulo}: ${p.nota}`}>
        {/* the zone the training aims for */}
        <rect x="14" y="34" width="312" height="30" rx="3" fill={CIELO} fillOpacity="0.35" stroke={TINTA} strokeOpacity="0.35" strokeDasharray="3 3" />
        <text x="320" y="28" textAnchor="end" className="font-bajada text-[12.5px] italic" fill={TINTA}>
          donde querés habitar
        </text>
        <line x1="14" y1="146" x2="326" y2="146" stroke={TINTA} strokeOpacity="0.5" />
        <path d={p.d} fill="none" stroke="var(--color-vino)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M14 136 C120 122 210 82 326 50" fill="none" stroke={TINTA} strokeWidth="1.5" strokeDasharray="5 4" />
        <circle cx="326" cy="50" r="3.5" fill={TINTA} />
        <text x="14" y="162" className="text-[9px] font-semibold uppercase tracking-[0.16em]" fill={GRIS}>hoy</text>
        <text x="326" y="162" textAnchor="end" className="text-[9px] font-semibold uppercase tracking-[0.16em]" fill={GRIS}>diciembre 2027</text>
      </svg>
      <ul className="mt-2 space-y-1 text-[13px] leading-snug text-texto">
        <li className="flex items-baseline gap-2.5">
          <span aria-hidden className="h-[2px] w-5 shrink-0 translate-y-[-3px] bg-[var(--color-vino)]" />
          <span><strong className="font-semibold text-[var(--color-vino)]">Tu patrón:</strong> {p.nota}</span>
        </li>
        <li className="flex items-baseline gap-2.5">
          <span aria-hidden className="w-5 shrink-0 translate-y-[-3px] border-t-[1.5px] border-dashed border-tinta" />
          <span><strong className="font-semibold text-tinta">Tu nueva frecuencia:</strong> habitarlo todos los días</span>
        </li>
      </ul>
    </Lamina>
  );
}

/** A short numbered list with thin rules, the way it reads in a printed report. */
export function Lista({ items }: { items: readonly string[] }) {
  return (
    <ol className="border-t border-tinta/20">
      {items.map((texto, i) => (
        <li key={texto} className="flex items-baseline gap-4 border-b border-tinta/20 py-3.5">
          <span aria-hidden className="w-5 shrink-0 font-bajada text-xl italic leading-none text-acento">{i + 1}</span>
          <span className="text-[16px] leading-snug text-texto">{texto}</span>
        </li>
      ))}
    </ol>
  );
}


// ---------- Sheets after the reference roadmap ----------
// Texts marked BORRADOR here are placeholders taken from the planning call, until Paula's narrative.

/** BORRADOR: the three levels of the method, with how each one is recognised; hers marked. */
const CAPAS: { id: NivelId; nombre: string; titulo: string; texto: string; senal: string }[] = [
  {
    id: "hacer",
    nombre: "Hacer",
    titulo: "Nivel 1 · Hacer",
    texto: "Manifestás en primer orden: buscás cambiar lo que tenés con técnicas, rituales y vision boards. El foco está en el resultado de afuera, y adentro todo sigue igual.",
    senal: "Lo reconocés porque saltás de una técnica a otra buscando la que funcione.",
  },
  {
    id: "sentir",
    nombre: "Sentir",
    titulo: "Nivel 2 · Sentir",
    texto: "Visitás la abundancia, pero todavía no la habitás. Tenés momentos de confianza y algunos resultados, pero tu frecuencia, el estado al que volvés, sigue siendo el de siempre.",
    senal: "Lo reconocés porque meditás y te sentís en paz, y algo pasa y vuelve la angustia.",
  },
  {
    id: "ser",
    nombre: "Ser",
    titulo: "Nivel 3 · Ser",
    texto: "Ya empezaste a transformar quién sos y tuviste resultados, pero todavía no lográs sostenerlos. Tu salto es el segundo orden: aprender a cuidar esa nueva realidad.",
    senal: "Lo reconocés porque llegás a lo que querías y, al tiempo, volvés a lo conocido.",
  },
];

export function TresCapas({ nivel }: { nivel: NivelId }) {
  return (
    <ol className="relative mx-auto mt-8 max-w-[36rem] space-y-4">
      <span aria-hidden className="absolute bottom-10 left-[2.3rem] top-10 w-px border-l border-dashed border-acento/50" />
      {CAPAS.map((c) => {
        const es = c.id === nivel;
        return (
          <li key={c.id} className={`relative flex gap-4 p-4 ${es ? "tarjeta-activa" : "tarjeta !shadow-none opacity-90"}`}>
            <span
              className={`relative z-10 flex h-[3.6rem] w-[3.6rem] shrink-0 items-center justify-center rounded-full border-2 text-[10px] font-bold uppercase tracking-[0.12em] ${
                es ? "border-acento bg-acento text-crema" : "border-acento/50 bg-crema text-acento"
              }`}
            >
              {c.nombre}
            </span>
            <div>
              <p className="font-display text-lg font-black leading-tight text-tinta">
                {c.titulo}
                {es && <span className="ml-2 font-bajada text-lg font-semibold italic text-acento">← estás acá</span>}
              </p>
              <p className="mt-1 leading-snug text-texto">{c.texto}</p>
              <p className="mt-1.5 font-bajada text-[1.05rem] italic leading-snug text-gris">{c.senal}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Old identity and new identity, with a bridge between them. */
export function Puente({ vieja, nueva, etiquetas }: { vieja: string; nueva: string; etiquetas: [string, string] }) {
  return (
    <div className="mt-8 grid grid-cols-[minmax(0,1fr)_4.5rem_minmax(0,1fr)] items-center gap-2">
      <div className="tarjeta p-3 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gris">{etiquetas[0]}</p>
        <p className="mt-1 text-[15px] font-medium leading-snug text-texto">{vieja}</p>
      </div>
      <svg viewBox="0 0 72 40" aria-hidden className="w-full">
        <path d="M2 30 Q36 2 70 30" fill="none" stroke="var(--color-acento)" strokeWidth="2" />
        <path d="M2 30 L70 30" stroke="var(--color-acento)" strokeWidth="2" />
        {[12, 22, 32, 42, 52, 62].map((x) => (
          <line key={x} x1={x} y1="30" x2={x} y2={30 - (24 * (1 - Math.pow((x - 36) / 34, 2)))} stroke="var(--color-acento)" strokeWidth="1.2" />
        ))}
      </svg>
      <div className="tarjeta-activa p-3 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-acento">{etiquetas[1]}</p>
        <p className="mt-1 text-[15px] font-semibold leading-snug text-tinta">{nueva}</p>
      </div>
    </div>
  );
}

/** «Within reach»: what her next level looks like, from her own roadmap. */
export function AlAlcance({ items }: { items: { titulo: string; texto: string }[] }) {
  return (
    <div className="mt-8 grid gap-3 sm:grid-cols-2">
      {items.map((it) => (
        <div key={it.titulo} className="border-l-2 border-acento py-1 pl-4">
          <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-tinta">{it.titulo}</p>
          <p className="mt-1 leading-snug text-texto">{it.texto}</p>
          <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-acento">✦ A tu alcance</p>
        </div>
      ))}
    </div>
  );
}

// ---------- More drawings after the reference (BORRADOR texts until Paula's narrative) ----------
// No numbers on screen: the drawings show where she is, never a score.

/** The five dimensions of the energetic state, from the masterclass. */
const EJES = ["Pensamientos", "Emociones", "Cuerpo", "Intenciones", "Espiritualidad"];
const HOY: Record<NivelId, number[]> = { hacer: [0.45, 0.4, 0.3, 0.45, 0.35], sentir: [0.55, 0.5, 0.35, 0.5, 0.55], ser: [0.7, 0.65, 0.55, 0.65, 0.7] };

export function Estrella5({ nivel }: { nivel: NivelId }) {
  const cx = 170;
  const cy = 118;
  const R = 84;
  const p = (i: number, k: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    return [cx + R * k * Math.cos(a), cy + R * k * Math.sin(a)];
  };
  const forma = (ks: number[]) => ks.map((k, i) => p(i, k).map((v) => v.toFixed(1)).join(",")).join(" ");
  return (
    <figure className="mt-6">
      <p className="mx-auto max-w-[32rem] text-center leading-relaxed text-texto">Tu estado energético en sus cinco dimensiones, hoy y en tu siguiente nivel. El cambio es integral: no podés pensar una cosa y sentir otra.</p>
      <svg viewBox="-30 0 400 236" className="mx-auto mt-2 block w-full max-w-sm" role="img" aria-label="Tu siguiente nivel, comparado con hoy">
        {[0.25, 0.5, 0.75, 1].map((k) => (
          <polygon key={k} points={forma([k, k, k, k, k])} fill="none" stroke="var(--color-gris)" strokeOpacity="0.4" />
        ))}
        {EJES.map((_, i) => {
          const [x, y] = p(i, 1);
          return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--color-gris)" strokeOpacity="0.3" />;
        })}
        <polygon points={forma([0.92, 0.9, 0.88, 0.92, 0.9])} fill="var(--color-acento)" fillOpacity="0.15" stroke="var(--color-acento)" strokeWidth="2" />
        <polygon points={forma(HOY[nivel])} fill="var(--color-acero)" fillOpacity="0.35" stroke="var(--color-tinta)" strokeWidth="1.5" strokeDasharray="4 3" />
        {EJES.map((e, i) => {
          const [x, y] = p(i, 1.14);
          const ancla = Math.abs(x - cx) < 8 ? "middle" : x > cx ? "start" : "end";
          return (
            <text key={e} x={x} y={y + 4} textAnchor={ancla} className="text-[10px] font-semibold uppercase tracking-[0.05em]" fill="var(--color-tinta)">
              {e}
            </text>
          );
        })}
      </svg>
      <figcaption className="mt-1 flex justify-center gap-5 text-[13px] text-texto">
        <span className="flex items-center gap-2"><span className="h-0 w-5 border-t-2 border-dashed border-tinta" />hoy</span>
        <span className="flex items-center gap-2"><span className="h-0.5 w-5 bg-acento" />tu siguiente nivel</span>
      </figcaption>
    </figure>
  );
}
