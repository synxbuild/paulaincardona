"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Globe } from "lucide-react";
import { AR, BO, BR, CL, CO, CR, CU, DO, EC, ES, GT, HN, MX, NI, PA, PE, PR, PY, SV, US, UY, VE } from "country-flag-icons/react/3x2";
import type { EstadoAplicacion } from "@/app/aplicar/acciones";
import { SierraCampos, recordarPersona } from "@/components/sierra-tracking";
import { OTRO, PAISES, PAIS_INICIAL, bandera, buscarPais } from "@/components/registro-webinar/paises";
import { sugerirTrato, type Trato } from "@/lib/trato";
import type { TextosFormulario } from "./contenido";
import { medirPaso, sesionDelRecorrido } from "./embudo";
import { SEPARADOR, pasoDe, type Pregunta } from "./preguntas";

// Drawn flags (SVG): they look the same everywhere, Windows included, which has no emoji flags.
const BANDERAS: Record<string, typeof AR> = { AR, BO, BR, CL, CO, CR, CU, DO, EC, ES, GT, HN, MX, NI, PA, PE, PR, PY, SV, US, UY, VE };

const campoBase =
  "mt-1.5 rounded-lg border border-tinta bg-white p-3.5 text-base font-normal tracking-normal outline-none transition focus:ring-2 focus:ring-acento/30";
const campo = `${campoBase} w-full`;

const inicial: EstadoAplicacion = { error: "" };
const TRATOS = { f: "Femenino", m: "Masculino" };

/**
 * Step-by-step application: one question per screen, then the contact details. A single-choice
 * question moves on by itself; multiple-choice and open ones have a «Siguiente» button. Answers
 * travel as hidden fields (several options joined by commas); the server checks and scores them.
 * `mide`: the team panel counts how far people get. Only the sales form does it.
 */
export function FormularioAplicacion({
  preguntas,
  textos,
  accion,
  mide = false,
}: {
  preguntas: Pregunta[];
  textos: TextosFormulario;
  accion: (anterior: EstadoAplicacion, datos: FormData) => Promise<EstadoAplicacion>;
  mide?: boolean;
}) {
  const [estado, enviar, enviando] = useActionState(accion, inicial);
  const total = preguntas.length + 1; // the questions + the contact step
  const [paso, setPaso] = useState(0);
  const [respuestas, setRespuestas] = useState<Record<string, string>>({});
  const v = estado.valores;
  const [pais, setPais] = useState(v?.pais ?? PAIS_INICIAL);
  const elegido = buscarPais(pais);
  const Bandera = elegido ? BANDERAS[elegido.iso] : undefined;

  // The name only proposes feminine or masculine; what the person taps wins.
  const [nombre, setNombre] = useState("");
  const [tratoElegido, setTratoElegido] = useState<Trato | null>(null);
  const trato = tratoElegido ?? sugerirTrato(nombre);

  const urlLanding = useRef<HTMLInputElement>(null);
  const referente = useRef<HTMLInputElement>(null);
  const sesion = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (urlLanding.current) urlLanding.current.value = window.location.href;
    if (referente.current) referente.current.value = document.referrer;
    if (!mide) return;
    if (sesion.current) sesion.current.value = sesionDelRecorrido();
    medirPaso(0);
    // React empties them after a rejected submit: they are filled in again.
  }, [estado.intento, mide]);

  // Moves focus to the new step's title, so screen readers and keyboards follow along.
  const titulo = useRef<HTMLHeadingElement>(null);
  const primerRender = useRef(true);
  useEffect(() => {
    if (primerRender.current) {
      primerRender.current = false;
      return;
    }
    titulo.current?.focus();
    if (mide) medirPaso(pasoDe(paso));
  }, [paso, mide]);

  const avance = useRef(0);
  useEffect(() => () => window.clearTimeout(avance.current), []);

  function anotar(preguntaId: string, valor: string) {
    // The first answer is what tells who started from who only looked.
    if (mide) medirPaso(pasoDe(0));
    setRespuestas((r) => ({ ...r, [preguntaId]: valor }));
  }

  function siguiente(pausa = 0) {
    // With a single choice, a short pause so the chosen option is seen marked before moving on.
    window.clearTimeout(avance.current);
    avance.current = window.setTimeout(() => setPaso((p) => Math.min(p + 1, preguntas.length)), pausa);
  }

  const pregunta = preguntas[paso];
  const enDatos = paso === preguntas.length;

  return (
    <form
      action={enviar}
      onSubmit={(e) => recordarPersona(String(new FormData(e.currentTarget).get("email") ?? ""))}
      className="flex flex-col"
    >
      <input ref={urlLanding} type="hidden" name="landing_url" />
      <input ref={referente} type="hidden" name="referente" />
      <input ref={sesion} type="hidden" name="sesion" />
      {/* React resets the form after each submit: the key refills path and UTMs after an error. */}
      <SierraCampos key={estado.intento ?? 0} />
      <input type="hidden" name="trato" value={trato} />
      {preguntas.map((p) => (
        <input key={p.id} type="hidden" name={`r_${p.id}`} value={respuestas[p.id] ?? ""} />
      ))}

      {/* Progress: one segment per step */}
      <div aria-hidden className="flex gap-1.5">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i <= paso ? "bg-acento" : "bg-linea"}`} />
        ))}
      </div>
      <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-gris">
        {enDatos ? "Último paso" : `${textos.progreso} ${paso + 1} de ${preguntas.length}`}
      </p>

      {pregunta && (
        <fieldset key={pregunta.id} className="paso-aplicacion mt-3">
          <legend className="sr-only">{pregunta.titulo}</legend>
          <h3 ref={titulo} tabIndex={-1} className="font-display text-[1.3rem] font-bold leading-snug outline-none sm:text-[1.4rem]">
            {pregunta.titulo}
          </h3>
          {pregunta.ayuda && <p className="mt-1.5 text-[14px] leading-snug text-gris">{pregunta.ayuda}</p>}
          <Respuesta
            pregunta={pregunta}
            valor={respuestas[pregunta.id] ?? ""}
            onCambio={(valor) => anotar(pregunta.id, valor)}
            onSeguir={siguiente}
          />
        </fieldset>
      )}

      {enDatos && (
        <div className="paso-aplicacion mt-3 flex flex-col gap-3.5">
          <div>
            <h3 ref={titulo} tabIndex={-1} className="font-display text-[1.3rem] font-bold leading-snug outline-none sm:text-[1.4rem]">
              {textos.tituloDatos}
            </h3>
            <p className="mt-1.5 text-[14px] leading-snug text-gris">{textos.ayudaDatos}</p>
          </div>

          <label className="block">
            <span className="block text-[13px] font-semibold uppercase tracking-[0.1em]">Nombre</span>
            <input
              name="nombre"
              required
              autoComplete="given-name"
              defaultValue={v?.nombre}
              onChange={(e) => setNombre(e.target.value)}
              className={campo}
              placeholder="Tu nombre"
            />
          </label>

          {textos.trato && (
          <div role="group" aria-labelledby="trato-titulo" className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <span id="trato-titulo" className="text-[14px] text-gris">{textos.trato}</span>
            <div className="flex rounded-full border border-tinta bg-white p-1">
              {(["f", "m"] as const).map((opcion) => (
                <button
                  key={opcion}
                  type="button"
                  aria-pressed={trato === opcion}
                  onClick={() => setTratoElegido(opcion)}
                  className={`min-h-11 rounded-full px-4 text-[14px] font-semibold transition-colors ${trato === opcion ? "bg-tinta text-white" : "text-gris"}`}
                >
                  {TRATOS[opcion]}
                </button>
              ))}
            </div>
          </div>
          )}

          <label className="block">
            <span className="block text-[13px] font-semibold uppercase tracking-[0.1em]">Email</span>
            <input name="email" type="email" required autoComplete="email" defaultValue={v?.email} className={campo} placeholder="tu@email.com" />
          </label>

          <div>
            <span className="block text-[13px] font-semibold uppercase tracking-[0.1em]">WhatsApp</span>
            <div className="flex gap-2">
              <div className={`${campoBase} relative flex w-[7.5rem] shrink-0 items-center gap-1.5 px-3 focus-within:ring-2 focus-within:ring-acento/30`}>
                {Bandera ? (
                  <Bandera aria-hidden className="h-[15px] w-[22px] shrink-0 rounded-[2px] shadow-[0_0_0_1px_rgba(28,36,48,0.12)]" />
                ) : (
                  <Globe aria-hidden className="h-[18px] w-[22px] shrink-0 text-gris" strokeWidth={1.6} />
                )}
                <span aria-hidden className="flex-1 text-base tabular-nums">
                  {elegido ? elegido.prefijo : "Otro"}
                </span>
                <ChevronDown aria-hidden className="h-4 w-4 shrink-0 text-gris" strokeWidth={1.8} />
                <select
                  name="pais"
                  aria-label="País del WhatsApp"
                  value={pais}
                  onChange={(e) => setPais(e.target.value)}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                >
                  {PAISES.map((p) => (
                    <option key={p.iso} value={p.iso}>
                      {`${bandera(p.iso)} ${p.nombre} (${p.prefijo})`}
                    </option>
                  ))}
                  <option value={OTRO}>🌎 Otro país</option>
                </select>
              </div>
              <input
                name="whatsapp"
                type="tel"
                required
                autoComplete="tel-national"
                inputMode="tel"
                defaultValue={v?.whatsapp}
                className={`${campo} min-w-0`}
                placeholder="Tu número"
              />
            </div>
          </div>

          {estado.error && (
            <p role="alert" className="rounded-lg bg-acento/10 px-4 py-2 text-sm font-medium text-acento">
              {estado.error}
            </p>
          )}

          <button
            type="submit"
            disabled={enviando}
            className={`group relative mt-1 flex w-full cursor-pointer items-center justify-center gap-3 overflow-hidden rounded-[10px] bg-gradient-to-br from-[#a12323] via-acento to-[#4a0909] p-5 text-[15px] font-semibold uppercase tracking-[0.1em] text-white shadow-[0_10px_24px_rgb(114_16_16/0.3)] ring-1 ring-inset ring-white/15 transition hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 disabled:cursor-wait disabled:opacity-60 ${enviando ? "" : "halo-acento"}`}
          >
            <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/15 to-transparent" />
            {!enviando && <span aria-hidden className="reflejo" />}
            <span className="relative">{enviando ? textos.enviando : textos.enviar}</span>
            {!enviando && (
              <ArrowRight aria-hidden className="empuja relative h-5 w-5 shrink-0 transition group-hover:translate-x-1" strokeWidth={2.2} />
            )}
          </button>
        </div>
      )}

      {paso > 0 && (
        <button
          type="button"
          onClick={() => setPaso((p) => p - 1)}
          disabled={enviando}
          className="mt-4 inline-flex items-center gap-1.5 self-start text-[13px] font-semibold uppercase tracking-[0.1em] text-gris transition hover:text-tinta disabled:opacity-50"
        >
          <ArrowLeft aria-hidden className="h-4 w-4" strokeWidth={2} />
          Atrás
        </button>
      )}
    </form>
  );
}

const OPCION = "flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-[15.5px] leading-snug transition hover:-translate-y-px";
const MARCADA = "border-acento bg-acento/[0.07] font-semibold text-acento";
const LIBRE = "border-tinta/70 bg-white hover:border-acento hover:bg-white";

/** The answer area of one question: options to tap, options to check, or a text box. */
function Respuesta({
  pregunta,
  valor,
  onCambio,
  onSeguir,
}: {
  pregunta: Pregunta;
  valor: string;
  onCambio: (valor: string) => void;
  onSeguir: (pausa?: number) => void;
}) {
  if (pregunta.tipo === "abierta") {
    // Measured like the server does (spaces collapsed), so the button never lets through what it rejects.
    const largo = valor.replace(/\s+/g, " ").trim().length;
    return (
      <div className="mt-4">
        <textarea
          aria-label={pregunta.titulo}
          value={valor}
          onChange={(e) => onCambio(e.target.value.slice(0, pregunta.maximo))}
          maxLength={pregunta.maximo}
          rows={5}
          placeholder={pregunta.ejemplo}
          className={`${campo} resize-none leading-relaxed`}
        />
        <p className="mt-1 text-right text-xs tabular-nums text-gris">
          {valor.length} / {pregunta.maximo}
        </p>
        <BotonSiguiente activo={largo >= pregunta.minimo} onClick={() => onSeguir()} />
      </div>
    );
  }

  const elegidas = valor ? valor.split(SEPARADOR) : [];
  const multiple = pregunta.tipo === "multiple";

  function tocar(id: string, sola?: boolean) {
    if (!multiple) {
      onCambio(id);
      onSeguir(220);
      return;
    }
    const sinSolas = elegidas.filter((e) => !pregunta.opciones.find((o) => o.id === e)?.sola);
    const nuevas = elegidas.includes(id) ? elegidas.filter((e) => e !== id) : sola ? [id] : [...sinSolas, id];
    onCambio(nuevas.join(SEPARADOR));
  }

  return (
    <>
      <div className="mt-4 flex flex-col gap-2.5">
        {pregunta.opciones.map((o) => {
          const marcada = elegidas.includes(o.id);
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={marcada}
              onClick={() => tocar(o.id, o.sola)}
              className={`${OPCION} ${marcada ? MARCADA : LIBRE}`}
            >
              <span
                aria-hidden
                className={`flex h-5 w-5 shrink-0 items-center justify-center border transition ${multiple ? "rounded-md" : "rounded-full"} ${
                  marcada ? "border-acento bg-acento text-white" : "border-tinta/50"
                }`}
              >
                {marcada && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </span>
              <span>
                {o.texto}
                {o.detalle && <span className={`mt-0.5 block text-[14px] font-normal ${marcada ? "text-acento/80" : "text-gris"}`}>{o.detalle}</span>}
              </span>
            </button>
          );
        })}
      </div>
      {multiple && <BotonSiguiente activo={elegidas.length > 0} onClick={() => onSeguir()} />}
    </>
  );
}

function BotonSiguiente({ activo, onClick }: { activo: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      disabled={!activo}
      onClick={onClick}
      className="mt-4 flex w-full items-center justify-center gap-2 rounded-[10px] bg-tinta px-5 py-3.5 text-[14px] font-semibold uppercase tracking-[0.1em] text-white transition hover:brightness-125 disabled:cursor-not-allowed disabled:opacity-40"
    >
      Siguiente
      <ArrowRight aria-hidden className="h-4 w-4" strokeWidth={2.2} />
    </button>
  );
}
