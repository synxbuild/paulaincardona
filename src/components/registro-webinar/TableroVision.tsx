"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { Heart } from "lucide-react";
import { ENCABEZADO } from "./contenido";
import { Destello, Destellos, Foto, Polaroid } from "./ui";
import { FOTOS } from "./fotos";

// ② Hero board: a vision board that comes apart. The clippings (what you "pin" to manifest) can be
// tapped to drop them or dragged with the mouse, and they drop on their own when you scroll down.
// What stays: Paula and the date of the live session. That is the masterclass message: let go.
// Under most clippings there is a real photo of Paula: what arrived once she let it go. It develops
// like a Polaroid when the clipping falls, held by the same pin.
// Every size inside uses cqw (percent of the board width), so it scales the same on phone and desktop.

type Pieza = {
  id: string;
  nombre: string;
  /** Position and width in % of the board; rotation in degrees. */
  x: number;
  y: number;
  w: number;
  r: number;
  contenido: ReactNode;
  /** Real photo revealed when the clipping falls: width in % of the board, aspect ratio and tilt. */
  revela?: { foto: (typeof FOTOS)[keyof typeof FOTOS]; w: number; aspecto: string; r: number; posicion?: string };
};

const PIEZAS: Pieza[] = [
  {
    id: "postit",
    nombre: "post-it «lo quiero ya»",
    x: 2, y: 3, w: 22, r: -7,
    revela: { foto: FOTOS.elefante, w: 27, aspecto: "4/3", r: -4, posicion: "60% 40%" },
    contenido: (
      <div className="bg-cielo px-[2cqw] pb-[3.2cqw] pt-[3cqw] shadow-[0_6px_14px_rgba(28,36,48,0.18)]">
        <p className="font-manuscrita text-[5.2cqw] leading-none text-tinta">lo quiero ya!!</p>
      </div>
    ),
  },
  {
    id: "pasaje",
    nombre: "foto de los pasajes",
    x: 71, y: 2, w: 21, r: 6,
    revela: { foto: FOTOS.playa, w: 22, aspecto: "4/5", r: -3, posicion: "50% 60%" },
    contenido: (
      <div className="bg-papel p-[1.1cqw] pb-0 shadow-[0_6px_14px_rgba(28,36,48,0.2)]">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-arena">
          <Image src={FOTOS.pasaporte.src} alt="" fill sizes="(min-width: 1024px) 170px, 26vw" className="object-cover" draggable={false} />
        </div>
        <p className="py-[0.9cqw] text-center font-manuscrita text-[3cqw] leading-none text-tinta">el viaje ✈</p>
      </div>
    ),
  },
  {
    id: "cheque",
    nombre: "cheque del universo",
    x: 0, y: 36, w: 36, r: -5,
    revela: { foto: FOTOS.podcast, w: 27, aspecto: "4/3", r: 3, posicion: "50% 30%" },
    contenido: (
      <div className="rounded-[0.8cqw] border border-acero/40 bg-[#eef2f7] px-[2.4cqw] py-[2cqw] text-left shadow-[0_6px_14px_rgba(28,36,48,0.18)]">
        <p className="flex justify-between text-[1.5cqw] font-semibold uppercase tracking-[0.16em] text-acero">
          <span>Banco del Universo</span>
          <span>Nº 2027</span>
        </p>
        <p className="mt-[1cqw] font-display text-[5.2cqw] font-black leading-none text-tinta">$1.000.000</p>
        <p className="mt-[1.2cqw] border-b border-acero/50 pb-[0.6cqw] font-manuscrita text-[3.6cqw] leading-none text-acento">
          páguese a: mí
        </p>
      </div>
    ),
  },
  {
    id: "amor",
    nombre: "recorte «amor»",
    x: 78, y: 42, w: 20, r: 6,
    revela: { foto: FOTOS.pareja, w: 22, aspecto: "1/1", r: -5, posicion: "50% 40%" },
    contenido: (
      <div className="flex flex-col items-center bg-acento px-[2cqw] py-[2.4cqw] text-papel shadow-[0_6px_14px_rgba(28,36,48,0.22)] [clip-path:polygon(2%_4%,30%_0,64%_3%,100%_0,97%_38%,100%_72%,96%_100%,58%_97%,24%_100%,0_96%,3%_58%,0_22%)]">
        <Heart className="h-[7cqw] w-[7cqw]" fill="currentColor" strokeWidth={0} />
        <p className="mt-[1cqw] font-display text-[3.4cqw] font-black uppercase tracking-[0.1em]">amor</p>
      </div>
    ),
  },
  {
    id: "anio",
    nombre: "letras recortadas «2027»",
    x: 30, y: 88.5, w: 34, r: -2,
    contenido: (
      <div className="flex justify-center gap-[0.8cqw]">
        {[
          ["2", "bg-tinta font-display text-papel", "-rotate-6"],
          ["0", "bg-papel font-bajada italic text-acento", "rotate-3"],
          ["2", "bg-cielo font-display text-tinta", "-rotate-2"],
          ["7", "bg-acento font-bajada italic text-papel", "rotate-6"],
        ].map(([digito, estilo, giro], i) => (
          <span
            key={i}
            className={`flex h-[8cqw] w-[6.4cqw] items-center justify-center text-[6cqw] font-black leading-none shadow-[0_4px_10px_rgba(28,36,48,0.2)] ${estilo} ${giro}`}
          >
            {digito}
          </span>
        ))}
      </div>
    ),
  },
];

/**
 * Left edge in the board for something centered at `centro` (% of the board) that is `ancho` wide.
 * On phones the board sets --abre > 1, so whatever sits on the sides opens outward from the center
 * into the free side margins, and --agranda makes the revealed photos bigger. From sm up both are 1.
 */
const izquierda = (centro: number, ancho: number, agranda = false) =>
  `calc(50% + ${centro - 50}% * var(--abre) - ${ancho / 2}%${agranda ? " * var(--agranda)" : ""})`;

const prefiereQuieto = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function TableroVision() {
  const tablero = useRef<HTMLDivElement>(null);
  const [sueltos, setSueltos] = useState<string[]>([]);
  const todos = sueltos.length === PIEZAS.length;

  const soltar = (id: string) => setSueltos((s) => (s.includes(id) ? s : [...s, id]));

  // When the board is mostly scrolled past, whatever is still pinned drops on its own, one by one.
  useEffect(() => {
    const el = tablero.current;
    if (!el || prefiereQuieto()) return;
    let hecho = false;
    const timers: number[] = [];
    const obs = new IntersectionObserver(
      ([e]) => {
        if (hecho || e.intersectionRatio > 0.55 || e.boundingClientRect.top > 0) return;
        hecho = true;
        PIEZAS.forEach((p, i) => timers.push(window.setTimeout(() => soltar(p.id), i * 160)));
      },
      { threshold: [0, 0.25, 0.55, 1] },
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="w-full">
      {/* En el celu el tablero se achica según el alto de la pantalla, para que el botón entre en la primera vista. */}
      <div ref={tablero} className="@container relative mx-auto aspect-square [--abre:1.3] [--agranda:1.4] sm:[--abre:1] sm:[--agranda:1] w-full max-w-[clamp(13rem,calc(100svh-25rem),17.5rem)] min-[400px]:max-w-[clamp(13rem,calc(100svh-25rem),19.5rem)] sm:max-w-[34rem] lg:max-w-none">
        {/* Paula en el arco, con su contorno corrido: lo que queda cuando se suelta todo */}
        <div className="absolute left-1/2 top-[2%] z-10 aspect-[3/4] w-[52%] -translate-x-1/2">
          <div aria-hidden className="absolute inset-0 translate-x-[2cqw] translate-y-[2cqw] rounded-t-full border border-tinta" />
          <Foto
            foto={FOTOS.retrato}
            sizes="(min-width: 1024px) 300px, (min-width: 640px) 280px, 52vw"
            posicion="50% 20%"
            cargarYa
            className="h-full w-full rounded-t-full"
          />
        </div>

        <div className="absolute top-[56%] z-20 w-[30%]" style={{ left: izquierda(83, 30) }}>
          <Polaroid foto={FOTOS.cafe} sizes="(min-width: 1024px) 170px, 30vw" posicion="50% 15%" className="flota rotate-[6deg]" />
        </div>

        <Calendario />

        <Destellos className="left-[24%] top-[-2%] z-0 scale-75" />
        <Destello className="titila absolute bottom-[16%] right-[2%] z-0 h-[5cqw] w-[5cqw]" />

        {PIEZAS.map((p) => (
          <Recorte key={p.id} pieza={p} suelto={sueltos.includes(p.id)} onSoltar={() => soltar(p.id)} />
        ))}

        {/* La pista va dentro del tablero, justo debajo de Paula: no suma alto a la página. */}
        <p
          aria-live="polite"
          className="pointer-events-none absolute left-1/2 top-[74.5%] z-[35] w-[34%] -translate-x-1/2 text-balance text-center font-bajada text-[clamp(0.8rem,4.2cqw,1.35rem)] font-medium italic leading-tight text-acento"
        >
          {todos ? ENCABEZADO.tableroFinal : ENCABEZADO.tableroPista}
        </p>
      </div>
    </div>
  );
}

/** Tear-off desk calendar on the live day, with the 19 circled by hand. It does not fall. */
function Calendario() {
  return (
    <div className="absolute top-[65%] z-20 w-[29%] -rotate-[4deg]" style={{ left: izquierda(17.5, 29) }}>
      {/* hojas de abajo, un poco corridas */}
      <div aria-hidden className="absolute inset-0 translate-x-[1.2cqw] translate-y-[1.2cqw] rotate-[3deg] rounded-[1.2cqw] bg-papel/80 shadow-[0_4px_10px_rgba(28,36,48,0.12)]" />
      <div className="relative overflow-hidden rounded-[1.2cqw] bg-papel text-center shadow-[0_10px_22px_rgba(28,36,48,0.22)]">
        <div className="bg-acento pb-[1cqw] pt-[1.4cqw]">
          <div aria-hidden className="mb-[0.8cqw] flex justify-center gap-[9cqw]">
            <span className="h-[1.4cqw] w-[1.4cqw] rounded-full bg-oscuro/70" />
            <span className="h-[1.4cqw] w-[1.4cqw] rounded-full bg-oscuro/70" />
          </div>
          <p className="text-[2.2cqw] font-semibold uppercase tracking-[0.24em] text-papel">Diciembre</p>
        </div>
        <div className="px-[2cqw] pb-[2cqw] pt-[1.4cqw]">
          <p className="text-[1.8cqw] font-semibold uppercase tracking-[0.2em] text-gris">Sábado</p>
          <div className="relative mx-auto w-fit">
            <p className="font-display text-[13cqw] font-black leading-[1.05] text-tinta">19</p>
            {/* Círculo a mano que se dibuja una vez */}
            <svg aria-hidden viewBox="0 0 100 100" fill="none" className="absolute -inset-[2.4cqw] h-[calc(100%+4.8cqw)] w-[calc(100%+4.8cqw)]">
              <path
                d="M52 9 C82 7 95 30 92 52 C89 78 62 93 39 89 C15 85 4 62 8 39 C12 17 35 6 63 11"
                stroke="var(--color-acento)"
                strokeWidth="3.2"
                strokeLinecap="round"
                pathLength={1}
                className="traza-una"
              />
            </svg>
          </div>
          <p className="mt-[0.6cqw] text-[1.8cqw] font-semibold uppercase tracking-[0.14em] text-acento">18:00 · En vivo</p>
        </div>
      </div>
    </div>
  );
}

/** A pinned clipping. Click or tap: it drops. Drag with the mouse: it moves. The pin stays on the board. */
function Recorte({ pieza, suelto, onSoltar }: { pieza: Pieza; suelto: boolean; onSoltar: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const desplazado = useRef({ dx: 0, dy: 0 });
  const arrastre = useRef<{ x0: number; y0: number; movio: boolean } | null>(null);
  const recienArrastrado = useRef(false);

  // Falling: a small hop when it comes unpinned, then down with a turn while it fades out.
  useEffect(() => {
    const el = ref.current;
    if (!suelto || !el) return;
    const { dx, dy } = desplazado.current;
    if (prefiereQuieto()) {
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
      return;
    }
    const lado = pieza.x > 50 ? 1 : -1;
    el.animate(
      [
        { translate: `${dx}px ${dy}px`, rotate: `${pieza.r}deg`, opacity: 1 },
        { translate: `${dx + lado * 6}px ${dy - 14}px`, rotate: `${pieza.r + lado * 6}deg`, opacity: 1, offset: 0.14 },
        { translate: `${dx + lado * 60}px ${dy + window.innerHeight * 0.8}px`, rotate: `${pieza.r + lado * 55}deg`, opacity: 0 },
      ],
      { duration: 1400, easing: "cubic-bezier(0.45, 0, 0.8, 0.45)", fill: "forwards" },
    );
  }, [suelto, pieza.r, pieza.x]);

  return (
    <>
      {pieza.revela && <Revelada pieza={pieza} visible={suelto} />}
      <button
        ref={ref}
        type="button"
        aria-label={`Soltar ${pieza.nombre}`}
        disabled={suelto}
        onClick={() => {
          if (recienArrastrado.current) {
            recienArrastrado.current = false;
            return;
          }
          onSoltar();
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || suelto) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          arrastre.current = { x0: e.clientX - desplazado.current.dx, y0: e.clientY - desplazado.current.dy, movio: false };
        }}
        onPointerMove={(e) => {
          const a = arrastre.current;
          if (!a) return;
          const dx = e.clientX - a.x0;
          const dy = e.clientY - a.y0;
          if (!a.movio && Math.hypot(dx - desplazado.current.dx, dy - desplazado.current.dy) < 5) return;
          a.movio = true;
          desplazado.current = { dx, dy };
          e.currentTarget.style.translate = `${dx}px ${dy}px`;
        }}
        onPointerUp={() => {
          if (arrastre.current?.movio) recienArrastrado.current = true;
          arrastre.current = null;
        }}
        className="absolute z-30 cursor-grab select-none transition-[scale,filter] duration-300 hover:scale-[1.04] hover:drop-shadow-[0_10px_14px_rgba(28,36,48,0.2)] active:cursor-grabbing disabled:pointer-events-none"
        style={{ left: izquierda(pieza.x + pieza.w / 2, pieza.w), top: `${pieza.y}%`, width: `${pieza.w}%`, rotate: `${pieza.r}deg` }}
      >
        {pieza.contenido}
      </button>
      {/* La chinche queda clavada sosteniendo la foto; si abajo no hay foto, se va con el recorte. */}
      <Chinche x={pieza.x + pieza.w / 2} y={pieza.y + 1.8} cae={suelto && !pieza.revela} />
    </>
  );
}

/** The photo under a clipping. Its top center sits on the clipping pin, so the pin now holds it. */
function Revelada({ pieza, visible }: { pieza: Pieza; visible: boolean }) {
  const { foto, w, aspecto, r, posicion = "50% 50%" } = pieza.revela!;
  const clavo = pieza.x + pieza.w / 2;
  const centro = Math.min(Math.max(clavo - w / 2, 0.5), 99.5 - w) + w / 2;
  return (
    <figure
      aria-hidden={!visible}
      className={`pointer-events-none absolute z-[25] bg-papel p-[1.1cqw] pb-0 shadow-[0_10px_22px_rgba(28,36,48,0.22)] ${visible ? "revela opacity-100" : "opacity-0"}`}
      style={{ left: izquierda(centro, w, true), top: `${pieza.y - 1.6}%`, width: `calc(${w}% * var(--agranda))`, rotate: `${r}deg` }}
    >
      <div className="relative w-full overflow-hidden bg-arena" style={{ aspectRatio: aspecto }}>
        <Image src={foto.src} alt={foto.alt} fill sizes="(min-width: 1024px) 180px, 28vw" className="object-cover" style={{ objectPosition: posicion }} />
      </div>
      <figcaption className="py-[0.9cqw] text-center font-manuscrita text-[2.8cqw] leading-none text-acento">
        {ENCABEZADO.tableroLlego}
      </figcaption>
    </figure>
  );
}

/** Push pin seen from the side, slightly tilted: the needle tip sits on (x, y), in % of the board. */
function Chinche({ x, y, cae = false }: { x: number; y: number; cae?: boolean }) {
  const id = useId();
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 36"
      className="pointer-events-none absolute z-40 h-[5.4cqw] w-[3.6cqw] origin-bottom transition-[opacity,top] duration-700 ease-in -translate-x-1/2 -translate-y-full rotate-[18deg] drop-shadow-[1.5px_2px_1.5px_rgba(0,0,0,0.35)]"
      style={{ left: `calc(50% + ${x - 50}% * var(--abre))`, top: `${cae ? y + 10 : y}%`, opacity: cae ? 0 : 1 }}
    >
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#d65252" />
          <stop offset="0.45" stopColor="#9b1a1a" />
          <stop offset="1" stopColor="#3d0606" />
        </linearGradient>
      </defs>
      {/* aguja */}
      <path d="M12 24 L12 35" stroke="#9aa3ad" strokeWidth="1.6" strokeLinecap="round" />
      {/* base, cuerpo y cabeza */}
      <ellipse cx="12" cy="22.5" rx="7.5" ry="2.6" fill={`url(#${id})`} />
      <path d="M8.6 9 C9.4 13 9.6 17 9.2 21.5 L14.8 21.5 C14.4 17 14.6 13 15.4 9 Z" fill={`url(#${id})`} />
      <ellipse cx="12" cy="6.5" rx="8.5" ry="3.6" fill={`url(#${id})`} />
      <ellipse cx="12" cy="4.6" rx="8.5" ry="3.4" fill="#c43a3a" />
      {/* brillo */}
      <ellipse cx="9" cy="3.9" rx="3.2" ry="1.1" fill="white" opacity="0.45" />
    </svg>
  );
}
