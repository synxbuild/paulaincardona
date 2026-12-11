import type { ReactNode } from "react";
import Image, { type StaticImageData } from "next/image";

/* ---------- Elementos gráficos (todos dibujados acá: sin imágenes de terceros) ---------- */

/** Números siempre iguales a partir de una semilla, para que el papel rasgado no cambie entre cargas. */
function azar(semilla: number) {
  let s = semilla;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Borde de papel rasgado para el canto de arriba o de abajo de una franja. */
export function BordeRasgado({
  lado,
  color,
  semilla = 3,
}: {
  lado: "arriba" | "abajo";
  color: string;
  semilla?: number;
}) {
  const r = azar(semilla);
  const puntos: string[] = [];
  for (let x = 0; x <= 1200; x += 10 + r() * 14) puntos.push(`${x.toFixed(0)},${(3 + r() * 16).toFixed(1)}`);
  puntos.push("1200,10");
  const d = `M0,24 L0,10 L${puntos.join(" L")} L1200,24 Z`;
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 24"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-x-0 h-3 w-full md:h-5 ${
        lado === "arriba" ? "bottom-full" : "top-full rotate-180"
      }`}
      style={{ color }}
    >
      <path d={d} fill="currentColor" />
    </svg>
  );
}

/** Recorte con el canto de abajo rasgado (para tarjetas de papel). */
export function cantoRasgado(semilla = 5) {
  const r = azar(semilla);
  const abajo: string[] = [];
  for (let x = 100; x > 0; x -= 2 + r() * 3) abajo.push(`${x.toFixed(1)}% calc(100% - ${(r() * 9).toFixed(1)}px)`);
  return `polygon(0 0, 100% 0, ${abajo.join(", ")}, 0 calc(100% - 4px))`;
}

/** Tira de cinta de papel que «pega» fotos y recortes. */
export function Cinta({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`absolute z-10 block h-6 w-20 bg-crema/85 shadow-[0_1px_2px_rgba(28,36,48,0.12)] [clip-path:polygon(3%_0,97%_4%,100%_50%,96%_100%,4%_96%,0_50%)] sm:h-7 sm:w-24 ${className}`}
    />
  );
}

/** Destello de cuatro puntas con los lados curvos. */
export function Destello({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`shrink-0 ${className}`}>
      <path d="M12 0C12.7 8.2 15.8 11.3 24 12C15.8 12.7 12.7 15.8 12 24C11.3 15.8 8.2 12.7 0 12C8.2 11.3 11.3 8.2 12 0Z" fill="currentColor" />
    </svg>
  );
}

/** Grupo de tres destellos de distintos tamaños. */
export function Destellos({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute h-24 w-24 ${className}`}>
      <Destello className="titila absolute left-0 top-0 h-16 w-16" />
      <Destello className="titila absolute bottom-1 right-0 h-8 w-8 [animation-delay:-1.6s]" />
      <Destello className="titila absolute bottom-0 left-4 h-4 w-4 [animation-delay:-3s]" />
    </div>
  );
}

type Fase = "nueva" | "creciente" | "cuarto" | "gibosa" | "llena" | "menguante";
/** Cuánto se corre la sombra hacia la izquierda (negativo: hacia la derecha). */
const SOMBRA_LUNA: Record<Fase, number | null> = {
  nueva: null,
  creciente: 9,
  cuarto: 20,
  gibosa: 30,
  llena: null,
  menguante: -9,
};

/** Luna dibujada en una fase. */
export function Luna({ fase, className = "", animada = false }: { fase: Fase; className?: string; animada?: boolean }) {
  const desplazar = SOMBRA_LUNA[fase];
  const id = `luna-${fase}`;
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={`shrink-0 ${className}`}>
      <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="1" />
      {fase === "llena" && <circle cx="20" cy="20" r="18" fill="currentColor" />}
      {desplazar !== null && (
        <>
          <mask id={id}>
            <circle cx="20" cy="20" r="18" fill="white" />
            {/* Con «animada», la sombra va y viene muy despacio: la luna crece y mengua un poco. */}
            <circle cx={20 - desplazar} cy="20" r="18" fill="black" className={animada ? "mengua" : undefined} />
          </mask>
          <circle cx="20" cy="20" r="18" fill="currentColor" mask={`url(#${id})`} />
        </>
      )}
    </svg>
  );
}

/** Fila de fases de la luna, de nueva a llena y de vuelta. Con «animada», una ola de luz la recorre de punta a punta. */
export function FasesLunares({ className = "", animada = false }: { className?: string; animada?: boolean }) {
  const fases: Fase[] = ["nueva", "creciente", "cuarto", "gibosa", "llena", "gibosa", "cuarto", "creciente", "nueva"];
  return (
    <div aria-hidden className={`flex items-center justify-center gap-2.5 sm:gap-4 ${className}`}>
      {fases.map((f, i) => (
        <span key={i} className={animada ? "luz" : undefined} style={animada ? { animationDelay: `${i * 0.28}s` } : undefined}>
          <Luna fase={f} animada={animada} className={`h-5 w-5 sm:h-7 sm:w-7 ${i > 4 ? "-scale-x-100" : ""}`} />
        </span>
      ))}
    </div>
  );
}

/** Constelación: puntos unidos por líneas finas. Con «animada», las líneas se dibujan solas y las estrellas titilan. */
export function Constelacion({ className = "", animada = false }: { className?: string; animada?: boolean }) {
  const puntos: [number, number, number][] = [
    [10, 70, 2.2], [38, 52, 1.4], [62, 60, 2.8], [90, 30, 1.6], [120, 42, 2], [150, 12, 2.6], [138, 78, 1.3],
  ];
  return (
    <svg viewBox="0 0 160 90" aria-hidden fill="none" className={`pointer-events-none ${className}`}>
      <path
        d="M10 70 L38 52 L62 60 L90 30 L120 42 L150 12 M120 42 L138 78"
        stroke="currentColor"
        strokeWidth="0.6"
        pathLength={1}
        className={animada ? "traza" : undefined}
      />
      {puntos.map(([x, y, r], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r}
          fill="currentColor"
          className={animada ? "titila" : undefined}
          style={animada ? { transformOrigin: `${x}px ${y}px`, transformBox: "view-box", animationDelay: `${-i * 0.7}s` } : undefined}
        />
      ))}
    </svg>
  );
}

/** Sello circular con el texto girando alrededor. */
export function SelloCircular({ texto, className = "" }: { texto: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden className={`shrink-0 ${className}`}>
      <defs>
        <path id="circulo-sello" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" />
      </defs>
      <circle cx="60" cy="60" r="58" fill="var(--color-tinta)" />
      <circle cx="60" cy="60" r="33" fill="none" stroke="var(--color-crema)" strokeWidth="0.8" />
      <text fill="var(--color-crema)" fontSize="11" fontWeight="600" letterSpacing="3.1">
        <textPath href="#circulo-sello">{texto}</textPath>
      </text>
      <path
        d="M60 44C60.5 54 64 59.5 76 60C64 60.5 60.5 66 60 76C59.5 66 56 60.5 44 60C56 59.5 59.5 54 60 44Z"
        fill="var(--color-crema)"
      />
    </svg>
  );
}

/* ---------- Fotos ---------- */

type DatosFoto = { src: StaticImageData; alt: string };

/** Foto que llena su marco (el marco define la forma: arco, óvalo, rectángulo). */
export function Foto({
  foto,
  sizes,
  className = "",
  posicion = "50% 25%",
  cargarYa = false,
}: {
  foto: DatosFoto;
  sizes: string;
  className?: string;
  posicion?: string;
  cargarYa?: boolean;
}) {
  return (
    <div className={`group relative overflow-hidden bg-arena ${className}`}>
      <Image
        src={foto.src}
        alt={foto.alt}
        fill
        sizes={sizes}
        placeholder="blur"
        preload={cargarYa}
        loading={cargarYa ? "eager" : "lazy"}
        className="foto-viva object-cover"
        style={{ objectPosition: posicion }}
      />
    </div>
  );
}

/** Foto revelada con borde blanco, pegada con cinta. */
export function Polaroid({
  foto,
  sizes,
  className = "",
  posicion,
  cargarYa,
}: {
  foto: DatosFoto;
  sizes: string;
  className?: string;
  posicion?: string;
  cargarYa?: boolean;
}) {
  return (
    <figure
      className={`group bg-papel p-1.5 pb-6 shadow-[0_10px_24px_rgba(28,36,48,0.18)] transition-[rotate,scale,box-shadow] duration-500 hover:z-20 hover:rotate-0 hover:scale-[1.04] hover:shadow-[0_16px_34px_rgba(28,36,48,0.24)] sm:p-2.5 sm:pb-9 ${className}`}
    >
      <Cinta className="left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 -rotate-3" />
      <Foto foto={foto} sizes={sizes} posicion={posicion} cargarYa={cargarYa} className="aspect-[4/5] w-full" />
    </figure>
  );
}

/** Muestra un texto y resalta en amarillo lo que todavía está entre [corchetes]. */
export function Texto({ children }: { children: string }) {
  const partes = children.split(/(\[[^\]]+\])/g).filter(Boolean);
  return (
    <>
      {partes.map((parte, i) =>
        parte.startsWith("[") ? (
          <mark
            key={i}
            className="rounded bg-amber-200/70 px-1 text-inherit outline-1 outline-dashed outline-amber-500"
          >
            {parte}
          </mark>
        ) : (
          <span key={i}>{parte}</span>
        ),
      )}
    </>
  );
}

/** Lugar reservado para una foto o un mockup que todavía no tenemos. */
export function Hueco({ etiqueta, className = "" }: { etiqueta: string; className?: string }) {
  return (
    <div
      role="img"
      aria-label={etiqueta}
      className={`flex items-center justify-center bg-arena p-4 text-center text-sm text-gris ${className}`}
    >
      {etiqueta}
    </div>
  );
}

export function Antetitulo({
  children,
  claro = false,
  className = "",
}: {
  children: ReactNode;
  claro?: boolean;
  className?: string;
}) {
  return (
    <p
      className={`text-xs font-semibold uppercase tracking-[0.24em] sm:text-[13px] ${claro ? "text-linea" : "text-acento"} ${className}`}
    >
      {children}
    </p>
  );
}

/** Texto escrito a mano (Mrs Saint Delafield: necesita tamaño grande para leerse). */
export function Manuscrita({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`font-manuscrita text-[2.5rem] leading-[1.1] md:text-[2.75rem] ${className}`}>{children}</p>;
}

export function Sello({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`text-xs font-semibold uppercase tracking-[0.2em] ${className}`}>
      ✦ {children} ✦
    </p>
  );
}

/** Estrella de cuatro puntas. */
export function Estrella({ hueca = false, className = "" }: { hueca?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`h-4 w-4 shrink-0 ${className}`}>
      <path
        d="M12 0 L13.4 10.6 L24 12 L13.4 13.4 L12 24 L10.6 13.4 L0 12 L10.6 10.6 Z"
        fill={hueca ? "none" : "currentColor"}
        stroke={hueca ? "currentColor" : "none"}
        strokeWidth={hueca ? 1.2 : 0}
      />
    </svg>
  );
}

/** Flecha curva dibujada a mano. */
export function Flecha({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 70" aria-hidden fill="none" className={className}>
      <path
        d="M100 5 C 60 10, 90 60, 40 55 C 25 53, 15 45, 10 35"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path d="M10 35 L 8 50 M10 35 L 24 40" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

// El botón de reserva abre el pop-up del formulario (componente de cliente).
export { BotonReserva } from "./BotonReserva";

/** Doble línea que separa bloques grandes. */
export function Divisor() {
  return <div aria-hidden className="h-1 border-y border-tinta" />;
}

export function Seccion({
  children,
  className = "",
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`px-6 py-20 md:py-24 ${className}`}>
      <div className="mx-auto max-w-6xl">{children}</div>
    </section>
  );
}

/* ---------- Banderas (dibujadas simples, para que se vean igual en Windows, Mac y celular) ---------- */

export type CodigoPais = "ar" | "cl" | "co" | "mx" | "es";

export function Bandera({ pais, className = "" }: { pais: CodigoPais; className?: string }) {
  const franjas: Record<CodigoPais, ReactNode> = {
    ar: (
      <>
        <rect width="30" height="20" fill="#74acdf" />
        <rect y="6.67" width="30" height="6.66" fill="#fff" />
        <circle cx="15" cy="10" r="2.3" fill="#f6b40e" />
      </>
    ),
    cl: (
      <>
        <rect width="30" height="20" fill="#d52b1e" />
        <rect width="30" height="10" fill="#fff" />
        <rect width="10" height="10" fill="#0039a6" />
        <path d="M5 2.6l1 2.9h3l-2.4 1.8.9 2.9L5 8.4 2.5 10.2l.9-2.9L1 5.5h3z" fill="#fff" />
      </>
    ),
    co: (
      <>
        <rect width="30" height="20" fill="#ce1126" />
        <rect width="30" height="15" fill="#003893" />
        <rect width="30" height="10" fill="#fcd116" />
      </>
    ),
    mx: (
      <>
        <rect width="30" height="20" fill="#fff" />
        <rect width="10" height="20" fill="#006847" />
        <rect x="20" width="10" height="20" fill="#ce1126" />
        <circle cx="15" cy="10" r="2.2" fill="#8c5a2b" />
      </>
    ),
    es: (
      <>
        <rect width="30" height="20" fill="#aa151b" />
        <rect y="5" width="30" height="10" fill="#f1bf00" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 30 20" aria-hidden className={`h-3.5 w-[21px] shrink-0 overflow-hidden rounded-[2px] shadow-[0_0_0_0.5px_rgba(28,36,48,0.35)] saturate-[0.85] ${className}`}>
      {franjas[pais]}
    </svg>
  );
}

/* ---------- Bajadas, redes y Navidad ---------- */

/** Bajada larga en serif itálica: se lee bien en cualquier tamaño (la letra a mano no). */
export function Bajada({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`font-bajada text-[1.6rem] font-medium italic leading-snug md:text-[1.9rem] ${className}`}>{children}</p>
  );
}

export type Red = "instagram" | "youtube" | "tiktok";

/** Ícono de red social, dibujado simple y del color del texto. */
export function IconoRed({ red, className = "" }: { red: Red; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`shrink-0 ${className}`}>
      {red === "instagram" && (
        <g fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
        </g>
      )}
      {red === "youtube" && (
        <path
          fillRule="evenodd"
          fill="currentColor"
          d="M2.6 7.2c.2-1.5 1.3-2.6 2.8-2.7C7.6 4.3 9.8 4.2 12 4.2s4.4.1 6.6.3c1.5.1 2.6 1.2 2.8 2.7.2 1.6.3 3.2.3 4.8s-.1 3.2-.3 4.8c-.2 1.5-1.3 2.6-2.8 2.7-2.2.2-4.4.3-6.6.3s-4.4-.1-6.6-.3c-1.5-.1-2.6-1.2-2.8-2.7C2.4 15.2 2.3 13.6 2.3 12s.1-3.2.3-4.8ZM10 8.8v6.4l5.4-3.2L10 8.8Z"
        />
      )}
      {red === "tiktok" && (
        <path
          fill="currentColor"
          d="M16.4 2.5h-3.2v12.6a2.7 2.7 0 1 1-2.7-2.7c.3 0 .5 0 .8.1V9.2a6 6 0 1 0 5.1 5.9V8.6a7.6 7.6 0 0 0 4.2 1.3V6.7a4.2 4.2 0 0 1-4.2-4.2Z"
        />
      )}
    </svg>
  );
}

/** Copos de nieve quietos, repartidos al azar (siempre en el mismo lugar). */
export function Nieve({ cantidad = 70, semilla = 7, className = "" }: { cantidad?: number; semilla?: number; className?: string }) {
  const r = azar(semilla);
  const copos = Array.from({ length: cantidad }, () => ({ x: r() * 100, y: r() * 100, t: 0.6 + r() * 1.7, o: 0.2 + r() * 0.55 }));
  return (
    <svg aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}>
      {copos.map((c, i) => (
        <circle key={i} cx={`${c.x}%`} cy={`${c.y}%`} r={c.t} fill="white" opacity={c.o} />
      ))}
    </svg>
  );
}

const LUCES = ["#f7d98a", "#ffffff", "#e25c5c", "#b7cce3"];

/** Guirnalda de luces colgando de un cable, de punta a punta. */
export function Guirnalda({ className = "" }: { className?: string }) {
  const tramos = 8;
  const ancho = 1000 / tramos;
  // Cada tramo es una curva que cuelga: y = 6 + 56·t·(1 − t), con t de 0 a 1.
  const cable = Array.from({ length: tramos }, (_, i) => `M${i * ancho} 6 Q${i * ancho + ancho / 2} 34 ${(i + 1) * ancho} 6`).join(" ");
  const focos = Array.from({ length: tramos }, (_, i) =>
    [0.25, 0.5, 0.75].map((t) => ({ x: (i * ancho + ancho * t) / 10, y: 6 + 56 * t * (1 - t) })),
  ).flat();
  return (
    <div aria-hidden className={`pointer-events-none h-12 ${className}`}>
      <svg viewBox="0 0 1000 40" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-10 w-full">
        <path d={cable} fill="none" stroke="rgb(255 255 255 / 0.35)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      </svg>
      {focos.map((f, i) => {
        const color = LUCES[i % LUCES.length];
        return (
          <span
            key={i}
            className="titila absolute -translate-x-1/2"
            style={{ left: `${f.x}%`, top: `${f.y}px`, animationDelay: `${-(i % 5) * 0.9}s` }}
          >
            <span className="mx-auto block h-1.5 w-1 rounded-[1px] bg-white/40" />
            <span
              className="block h-3 w-2 rounded-full"
              style={{ backgroundColor: color, boxShadow: `0 0 10px 2px ${color}99` }}
            />
          </span>
        );
      })}
    </div>
  );
}

/* ---------- Logo ---------- */

/**
 * Monograma «PI» en cursiva dentro de un sello redondo, con una estrella de cuatro puntas.
 * «linea»: anillo fino del color del texto. «disco»: círculo lleno de tinta con las letras en crema.
 * Medida para que todo el trazo (también el remate de la «I») quede dentro del anillo interior.
 * La misma pieza, en PNG, es el favicon (src/app/icon.png) y está en docs/logo/.
 */
export function Monograma({ variante = "linea", className = "" }: { variante?: "linea" | "disco"; className?: string }) {
  const disco = variante === "disco";
  const letras = disco ? "var(--color-crema)" : "currentColor";
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={`shrink-0 overflow-visible ${className}`}>
      {disco ? (
        <circle cx="100" cy="100" r="96" fill="var(--color-tinta)" />
      ) : (
        <circle cx="100" cy="100" r="95" fill="none" stroke="currentColor" strokeWidth="2.5" />
      )}
      <circle cx="100" cy="100" r="86" fill="none" stroke={letras} strokeWidth="1.2" />
      <text
        x="78"
        y="132"
        textAnchor="middle"
        fontSize="93"
        letterSpacing="-13.5"
        fill={letras}
        stroke={letras}
        strokeWidth="1.1"
        style={{ fontFamily: "var(--font-pinyon), cursive" }}
      >
        PI
      </text>
      <path d="M100 22 L101.6 28.4 L108 30 L101.6 31.6 L100 38 L98.4 31.6 L92 30 L98.4 28.4 Z" fill={letras} />
    </svg>
  );
}

/** Logo completo: monograma + nombre en mayúsculas espaciadas + bajada. */
export function Logo({ bajada = true, className = "" }: { bajada?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 text-left ${className}`}>
      <Monograma className="h-10 w-10 sm:h-12 sm:w-12" />
      <span className="leading-none">
        {/* En el celu va en dos líneas («PAULA» / «INCARDONA») para que el logo no quede tan largo. */}
        <span className="block whitespace-nowrap font-display text-[13px] font-semibold leading-[1.15] tracking-[0.12em] sm:text-[16px] sm:leading-none">
          <span className="block sm:inline">PAULA</span> <span className="block sm:inline">INCARDONA</span>
        </span>
        {bajada && (
          <span className="mt-1.5 hidden whitespace-nowrap text-[10px] font-medium tracking-[0.16em] text-gris sm:block">
            MANIFESTACIÓN AVANZADA
          </span>
        )}
      </span>
    </span>
  );
}
