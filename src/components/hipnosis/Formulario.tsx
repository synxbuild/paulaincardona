"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { enviarFormulario } from "@/app/hipnosis/acciones";
import { useLocal } from "@/components/roadmap/useLocal";
import { conTrato, type Trato } from "@/lib/trato";
import { INICIO } from "./contenido";
import { Hoja } from "./Estados";
import {
  AVISO_CRISIS,
  LARGO_MAXIMO,
  OTRA,
  PASOS,
  PREGUNTAS_HIPNOSIS,
  PRIORITARIA,
  alternar,
  errorDe,
  largoDe,
  type CampoId,
  type Pregunta,
  type Valores,
} from "./preguntas";

/** What stays in her browser until she sends it. Health answers and consent are never kept there. */
type Borrador = { cambios: Partial<Valores>; pantalla: number };

const SIN_BORRADOR: Borrador = { cambios: {}, pantalla: -1 };
const esBorrador = (dato: unknown): dato is Borrador =>
  typeof dato === "object" && dato !== null && typeof (dato as Borrador).cambios === "object" && typeof (dato as Borrador).pantalla === "number";

const BOTON_PRINCIPAL =
  "flex min-h-13 w-full items-center justify-center gap-2 rounded-[10px] bg-acento px-6 text-[15px] font-semibold uppercase tracking-[0.1em] text-white transition-transform active:scale-[0.98] disabled:cursor-wait disabled:opacity-60";
const CAMPO =
  "w-full rounded-xl border border-tinta/70 bg-white px-4 py-3.5 text-base outline-none transition-colors focus:border-acento focus:ring-2 focus:ring-acento/30";

export function Formulario({
  marca,
  inicial,
  delRoadmap,
  recordatorio,
  equipo,
}: {
  marca: string;
  inicial: Valores;
  /** Questions that come filled from her roadmap. */
  delRoadmap: CampoId[];
  /** What she wrote in her roadmap about what holds her back. */
  recordatorio: string;
  equipo: boolean;
}) {
  const almacen = `hipnosis-borrador-${marca}`;
  const [borrador, guardar] = useLocal(almacen, SIN_BORRADOR, esBorrador);
  const [privado, setPrivado] = useState<Pick<Valores, "salud" | "consentimiento">>({ salud: [], consentimiento: [] });
  const [empezo, setEmpezo] = useState(false);
  const [error, setError] = useState("");
  const [enviando, enviar] = useTransition();

  const valores: Valores = { ...inicial, ...borrador.cambios, ...privado };
  const trato: Trato = valores.trato || "f";
  const total = PREGUNTAS_HIPNOSIS.length;
  const pantalla = empezo ? Math.min(Math.max(borrador.pantalla, 0), total - 1) : -1;
  const pregunta = PREGUNTAS_HIPNOSIS[pantalla];

  // Moves focus to the new question, so screen readers and keyboards follow along.
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (pantalla < 0) return;
    titulo.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [pantalla]);

  function cambiar<C extends keyof Valores>(campo: C, valor: Valores[C]) {
    setError("");
    if (campo === "salud" || campo === "consentimiento") setPrivado((p) => ({ ...p, [campo]: valor }));
    else guardar({ pantalla, cambios: { ...borrador.cambios, [campo]: valor } });
  }

  function ir(a: number) {
    setError("");
    guardar({ pantalla: a, cambios: borrador.cambios });
  }

  function siguiente() {
    if (!pregunta) return;
    const falta = errorDe(pregunta, valores);
    if (falta) return setError(falta);
    if (pantalla < total - 1) return ir(pantalla + 1);

    // The last one: anything missing further back takes her there.
    const pendiente = PREGUNTAS_HIPNOSIS.findIndex((p) => errorDe(p, valores));
    if (pendiente >= 0) {
      ir(pendiente);
      return setError(errorDe(PREGUNTAS_HIPNOSIS[pendiente], valores) ?? "");
    }
    enviar(async () => {
      try {
        const resultado = await enviarFormulario(marca, valores);
        if (resultado.ok) {
          try {
            localStorage.removeItem(almacen);
          } catch {}
          return;
        }
        const donde = PREGUNTAS_HIPNOSIS.findIndex((p) => p.id === resultado.falta);
        if (donde >= 0) ir(donde);
        setError(resultado.error);
      } catch {
        setError("No pudimos enviar. Revisá tu conexión y probá de nuevo: lo que escribiste sigue acá.");
      }
    });
  }

  if (!pregunta) {
    return (
      <Hoja>
        <div className="entra-suave my-auto py-10 text-center">
          <h1 className="text-balance font-display text-[2.2rem] font-black leading-[1.03] tracking-[-0.02em] sm:text-5xl">{INICIO.titulo}</h1>
          <p className="mx-auto mt-5 max-w-[34ch] text-pretty text-lg leading-relaxed text-texto">{INICIO.texto}</p>
          {equipo && <p className="mx-auto mt-4 w-fit rounded-full bg-tinta px-3 py-1 text-xs font-semibold text-white">Vista del equipo: no se puede enviar</p>}
          <button type="button" onClick={() => setEmpezo(true)} className={`${BOTON_PRINCIPAL} mt-8`}>
            {borrador.pantalla > 0 ? INICIO.seguir : INICIO.boton}
            <ArrowRight aria-hidden className="h-5 w-5" />
          </button>
          <p className="mx-auto mt-4 max-w-[36ch] text-sm text-gris">{INICIO.guardado}</p>
        </div>
      </Hoja>
    );
  }

  const esUltima = pantalla === total - 1;
  return (
    <Hoja>
      <div className="mt-6">
        <div aria-hidden className="flex gap-1.5">
          {PASOS.map((nombre, paso) => {
            const suyas = PREGUNTAS_HIPNOSIS.map((p, i) => (p.paso === paso ? i : -1)).filter((i) => i >= 0);
            const hechas = suyas.filter((i) => i <= pantalla).length / suyas.length;
            return (
              <span key={nombre} className="h-1.5 flex-1 overflow-hidden rounded-full bg-linea">
                <span className="block h-full origin-left bg-acento transition-transform duration-300" style={{ transform: `scaleX(${hechas})` }} />
              </span>
            );
          })}
        </div>
        <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-gris">
          Paso {pregunta.paso + 1} de {PASOS.length}: {PASOS[pregunta.paso]}
        </p>
      </div>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          siguiente();
        }}
        className="flex grow flex-col"
      >
        <div key={pregunta.id} className="paso-aplicacion mt-5">
          <h1 ref={titulo} id="pregunta" tabIndex={-1} className="text-balance font-display text-[1.6rem] font-bold leading-snug outline-none">
            {conTrato(pregunta.titulo, trato)}
          </h1>
          {pregunta.opcional && <p className="mt-1 text-sm font-semibold text-gris">Opcional</p>}
          {pregunta.ayuda && (
            <p id="ayuda" className="mt-2 text-pretty text-[15px] leading-relaxed text-gris">
              {conTrato(pregunta.ayuda, trato)}
            </p>
          )}
          {delRoadmap.includes(pregunta.id) && (
            <p className="mt-2 text-sm font-medium text-acento">
              {pregunta.id === "deseo" ? "Lo completamos con lo que escribiste en tu roadmap. Sumale detalles." : "Viene de tu roadmap. Cambialo si hoy elegís otra cosa."}
            </p>
          )}
          {pregunta.id === "soltar" && recordatorio && (
            <blockquote className="mt-3 rounded-xl bg-papel px-4 py-3 text-sm leading-relaxed text-texto">
              <span className="font-semibold">En tu roadmap escribiste:</span> «{recordatorio}»
            </blockquote>
          )}
          <div className="mt-5">
            <Campo pregunta={pregunta} valores={valores} trato={trato} cambiar={cambiar} />
          </div>
        </div>

        <div className="mt-auto pt-6">
          {error && (
            <p role="alert" className="mb-3 rounded-lg bg-acento/10 px-4 py-2.5 text-sm font-medium text-acento">
              {error}
            </p>
          )}
          <button type="submit" disabled={enviando || (esUltima && equipo)} className={BOTON_PRINCIPAL}>
            {esUltima ? (enviando ? "Enviando…" : "Enviar mis respuestas") : "Siguiente"}
            {!esUltima && <ArrowRight aria-hidden className="h-5 w-5" />}
          </button>
          <button
            type="button"
            disabled={enviando}
            onClick={() => (pantalla === 0 ? setEmpezo(false) : ir(pantalla - 1))}
            className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.1em] text-gris"
          >
            <ArrowLeft aria-hidden className="h-4 w-4" /> Atrás
          </button>
        </div>
      </form>
    </Hoja>
  );
}

function Campo({
  pregunta,
  valores,
  trato,
  cambiar,
}: {
  pregunta: Pregunta;
  valores: Valores;
  trato: Trato;
  cambiar: <C extends keyof Valores>(campo: C, valor: Valores[C]) => void;
}) {
  const id = pregunta.id;
  const describe = pregunta.ayuda ? "ayuda" : undefined;

  if (pregunta.tipo === "mail" || pregunta.tipo === "corto") {
    return (
      <input
        type={pregunta.tipo === "mail" ? "email" : "text"}
        autoComplete={pregunta.tipo === "mail" ? "email" : "off"}
        enterKeyHint="next"
        maxLength={pregunta.tipo === "mail" ? 200 : 60}
        aria-labelledby="pregunta"
        aria-describedby={describe}
        value={String(valores[id])}
        onChange={(e) => cambiar(id, e.target.value)}
        className={CAMPO}
      />
    );
  }

  if (pregunta.tipo === "largo") {
    const texto = String(valores[id]);
    const faltan = pregunta.minimo - largoDe(texto);
    return (
      <>
        <textarea
          rows={7}
          maxLength={LARGO_MAXIMO}
          aria-labelledby="pregunta"
          aria-describedby={describe}
          value={texto}
          onChange={(e) => cambiar(id, e.target.value)}
          className={`${CAMPO} resize-y leading-relaxed`}
        />
        <p className="mt-1 flex justify-between gap-3 text-xs tabular-nums text-gris">
          <span>{pregunta.minimo > 0 && (faltan > 0 ? `Faltan ${faltan} caracteres` : "Así está bien. Podés sumar más.")}</span>
          <span>
            {texto.length} / {LARGO_MAXIMO}
          </span>
        </p>
        {pregunta.ejemplo && (
          <p className="mt-3 text-sm leading-relaxed text-gris">
            <span className="font-semibold">Por ejemplo:</span> «{conTrato(pregunta.ejemplo, trato)}»
          </p>
        )}
      </>
    );
  }

  if (!("opciones" in pregunta)) return null;
  const varias = pregunta.tipo !== "unica";
  const elegidas = varias ? (valores[id] as string[]) : [valores[id] as string];

  const { tipo } = pregunta;
  const tocar = (opcion: string) => cambiar(id, (tipo === "unica" ? opcion : alternar(tipo, elegidas, opcion)) as Valores[typeof id]);

  return (
    <>
      <div role="group" aria-labelledby="pregunta" aria-describedby={describe} className="flex flex-col gap-2.5">
        {pregunta.opciones.map((o) => {
          const marcada = elegidas.includes(o.id);
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={marcada}
              onClick={() => tocar(o.id)}
              className={`flex min-h-13 w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-[15.5px] leading-snug transition-transform active:scale-[0.98] ${
                marcada ? "border-acento bg-white font-semibold text-acento" : "border-tinta/50 bg-white"
              }`}
            >
              <span
                aria-hidden
                className={`flex h-5 w-5 shrink-0 items-center justify-center border ${varias ? "rounded-md" : "rounded-full"} ${marcada ? "border-acento bg-acento text-white" : "border-tinta/50"}`}
              >
                {marcada && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </span>
              <span>
                {conTrato(o.texto, trato)}
                {o.detalle && <span className="mt-0.5 block text-[14px] font-normal text-gris">{o.detalle}</span>}
              </span>
            </button>
          );
        })}
      </div>
      {pregunta.tipo === "sensaciones" && elegidas.includes(OTRA) && (
        <input
          type="text"
          maxLength={40}
          aria-label="¿Cuál es la otra?"
          placeholder="¿Cuál?"
          value={valores.sensacionOtra}
          onChange={(e) => cambiar("sensacionOtra", e.target.value)}
          className={`${CAMPO} mt-2.5`}
        />
      )}
      {pregunta.tipo === "salud" && elegidas.includes(PRIORITARIA) && (
        <p role="status" className="mt-4 rounded-xl border-2 border-acento bg-white px-4 py-3 text-[15px] font-medium leading-relaxed">
          {conTrato(AVISO_CRISIS, trato)}
        </p>
      )}
    </>
  );
}
