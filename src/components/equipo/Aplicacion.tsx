"use client";

import { useId, useOptimistic, useState, useTransition } from "react";
import { ChevronDown, FileText, Mail, MessageCircle } from "lucide-react";
import { guardarSeguimiento } from "@/app/equipo/acciones";
import { CAMINOS, ESTADOS, LARGO_NOTA_EQUIPO, PANEL, TEMPERATURAS, type Estado } from "./contenido";
import type { FichaVisible } from "./Tablero";

const COLOR_ESTADO: Record<Estado, string> = {
  nueva: "bg-acento text-white",
  contactada: "bg-cielo text-tinta",
  agendada: "bg-cielo text-tinta",
  compro: "bg-tinta text-white",
  descartada: "bg-piedra text-gris",
};

const ACCION =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-tinta px-4 text-sm font-semibold transition-colors";

/** One application: the row says who and how much; opening it shows the answers and the follow-up. */
export function Aplicacion({ ficha }: { ficha: FichaVisible }) {
  const [abierta, setAbierta] = useState(false);
  const [estado, adelantarEstado] = useOptimistic(ficha.estado);
  const panel = useId();

  return (
    <li>
      <button
        type="button"
        aria-expanded={abierta}
        aria-controls={panel}
        onClick={() => setAbierta(!abierta)}
        className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 px-4 py-4 text-left transition-colors hover:bg-white sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1.3fr)_8.5rem_1.25rem] sm:px-5"
      >
        <span className="min-w-0">
          <span className="block truncate font-semibold">{ficha.nombre}</span>
          <span className="block text-sm text-gris">
            {ficha.cuando} · {CAMINOS[ficha.camino] ?? ficha.camino}
          </span>
        </span>
        <span className="col-start-1 row-start-2 min-w-0 text-sm sm:col-start-2 sm:row-start-1">
          <span className="block font-medium">{ficha.inversion}</span>
          <span className="block text-gris">
            {TEMPERATURAS[ficha.temperatura] ?? ficha.temperatura} · {ficha.puntos} de {ficha.maximo}
          </span>
        </span>
        <span className="col-start-2 row-start-1 justify-self-end sm:col-start-3 sm:justify-self-start">
          <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${COLOR_ESTADO[estado]}`}>
            {ESTADOS[estado]}
          </span>
        </span>
        <ChevronDown
          aria-hidden
          className={`col-start-2 row-start-2 h-5 w-5 justify-self-end text-gris transition-transform sm:col-start-4 sm:row-start-1 ${abierta ? "rotate-180" : ""}`}
        />
      </button>
      <div id={panel} hidden={!abierta}>
        {abierta && <Detalle ficha={ficha} estado={estado} adelantarEstado={adelantarEstado} />}
      </div>
    </li>
  );
}

function Detalle({ ficha, estado, adelantarEstado }: { ficha: FichaVisible; estado: Estado; adelantarEstado: (estado: Estado) => void }) {
  const campania = [ficha.utm?.utm_source, ficha.utm?.utm_campaign, ficha.utm?.utm_content].filter(Boolean).join(" · ");
  const datos: [string, string | null | undefined][] = [
    ["Mail", ficha.email],
    ["WhatsApp", ficha.telefono],
    ["País", ficha.pais],
    ["Código", ficha.codigo],
    ["Trato", ficha.trato],
    ["Viene de", campania],
  ];

  return (
    <div className="grid gap-8 border-t border-linea bg-white px-4 py-6 sm:px-5 lg:grid-cols-[1.5fr_1fr]">
      <section>
        <h2 className="font-display text-lg font-bold">{PANEL.respuestas}</h2>
        <dl className="mt-3 space-y-4">
          {ficha.respuestas.map(({ pregunta, respuesta }) => (
            <div key={pregunta}>
              <dt className="text-sm text-gris">{pregunta}</dt>
              <dd className="mt-0.5 max-w-[65ch] font-medium leading-relaxed [overflow-wrap:anywhere]">{respuesta}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* First on the phone: it is what the team opens the application for. */}
      <div className="order-first space-y-7 lg:order-none">
        <div className="flex flex-wrap gap-2">
          <a href={ficha.chat} target="_blank" rel="noreferrer" className={`${ACCION} bg-tinta text-white hover:bg-texto`}>
            <MessageCircle aria-hidden className="h-4 w-4" /> {PANEL.whatsapp}
          </a>
          {ficha.roadmap_url && (
            <a href={ficha.roadmap_url} target="_blank" rel="noreferrer" className={`${ACCION} hover:bg-papel`}>
              <FileText aria-hidden className="h-4 w-4" /> {PANEL.roadmap}
            </a>
          )}
          <a href={`mailto:${ficha.email}`} className={`${ACCION} hover:bg-papel`}>
            <Mail aria-hidden className="h-4 w-4" /> {PANEL.mail}
          </a>
        </div>

        <Seguimiento ficha={ficha} estado={estado} adelantarEstado={adelantarEstado} />

        <section>
          <h2 className="font-display text-lg font-bold">{PANEL.datos}</h2>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 text-sm">
            {datos.map(
              ([nombre, valor]) =>
                valor && (
                  <div key={nombre} className="contents">
                    <dt className="text-gris">{nombre}</dt>
                    <dd className="font-medium [overflow-wrap:anywhere]">{valor}</dd>
                  </div>
                ),
            )}
          </dl>
          {ficha.compradora && <p className="mt-3 inline-block rounded-full bg-cielo px-3 py-1 text-xs font-semibold">{PANEL.compradora}</p>}
        </section>
      </div>
    </div>
  );
}

/** Status and note. The status saves by itself; the note, with its button. */
function Seguimiento({ ficha, estado, adelantarEstado }: { ficha: FichaVisible; estado: Estado; adelantarEstado: (estado: Estado) => void }) {
  const campo = useId();
  // Null until someone writes: what another person saves shows up without erasing what is being written here.
  const [borrador, setBorrador] = useState<string | null>(null);
  const [aviso, setAviso] = useState<"" | "guardado" | "error">("");
  const [guardando, guardar] = useTransition();
  const [guardandoNota, guardarNota] = useTransition();
  const sinCambios = borrador === null || borrador.trim() === ficha.nota;

  function cambiarEstado(nuevo: Estado) {
    setAviso("");
    guardar(async () => {
      adelantarEstado(nuevo);
      const bien = await guardarSeguimiento(ficha.id, { estado: nuevo }).catch(() => false);
      setAviso(bien ? "guardado" : "error");
    });
  }

  function enviarNota() {
    if (borrador === null) return;
    const enviada = borrador;
    setAviso("");
    guardarNota(async () => {
      const bien = await guardarSeguimiento(ficha.id, { nota: enviada }).catch(() => false);
      setAviso(bien ? "guardado" : "error");
      // What was written while it was saving stays.
      if (bien) setBorrador((actual) => (actual === enviada ? null : actual));
    });
  }

  return (
    <section>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-lg font-bold">{PANEL.seguimiento}</h2>
        <p role="status" className={`text-sm font-medium ${aviso === "error" ? "text-acento" : "text-gris"}`}>
          {guardando || guardandoNota ? PANEL.guardando : aviso === "error" ? PANEL.errorGuardar : aviso === "guardado" ? PANEL.guardado : ""}
        </p>
      </div>
      <label htmlFor={`${campo}-estado`} className="mt-3 block text-sm text-gris">
        {PANEL.estado}
      </label>
      <select
        id={`${campo}-estado`}
        value={estado}
        disabled={guardando}
        onChange={(e) => cambiarEstado(e.target.value as Estado)}
        className="mt-1 min-h-11 w-full rounded-lg border border-linea bg-white px-3 text-base outline-none focus:border-tinta focus:ring-2 focus:ring-acento/20"
      >
        {Object.entries(ESTADOS).map(([id, nombre]) => (
          <option key={id} value={id}>
            {nombre}
          </option>
        ))}
      </select>
      <label htmlFor={`${campo}-nota`} className="mt-3 block text-sm text-gris">
        {PANEL.nota}
      </label>
      <textarea
        id={`${campo}-nota`}
        rows={3}
        maxLength={LARGO_NOTA_EQUIPO}
        value={borrador ?? ficha.nota}
        onChange={(e) => setBorrador(e.target.value)}
        placeholder={PANEL.ejemploNota}
        className="mt-1 w-full rounded-lg border border-linea bg-white px-3 py-2.5 text-base leading-relaxed outline-none placeholder:text-gris/80 focus:border-tinta focus:ring-2 focus:ring-acento/20"
      />
      <button
        type="button"
        onClick={enviarNota}
        disabled={sinCambios || guardandoNota}
        className={`${ACCION} mt-2 bg-papel hover:bg-white disabled:cursor-default disabled:border-linea disabled:text-gris`}
      >
        {PANEL.guardar}
      </button>
    </section>
  );
}
