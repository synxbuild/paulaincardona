"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Download, LoaderCircle, Pause, Play, RotateCcw } from "lucide-react";
import { marcarEscucha } from "@/app/hipnosis/acciones";

const AUDIO = "/hipnosis/audio";

function escribir(segundos: number): string {
  if (!Number.isFinite(segundos) || segundos < 0) return "--:--";
  const s = Math.floor(segundos);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * The player of her hypnosis: a moon that breathes while the audio plays and rests when it pauses (hipnosis.css).
 * «version» changes when the team replaces the audio, so the browser never mixes pieces of two files.
 */
export function Reproductor({ version }: { version: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [sonando, setSonando] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [fallo, setFallo] = useState(false);
  const [duracion, setDuracion] = useState(NaN);
  const [posicion, setPosicion] = useState(0);
  /** Where her finger is while she drags the bar. Null: not dragging. */
  const [arrastre, setArrastre] = useState<number | null>(null);
  const anotada = useRef(false);

  // The metadata can arrive, or fail, before the page is interactive: those events are not heard again.
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    if (a.readyState >= 1) setDuracion(a.duration);
    if (a.error) setFallo(true);
  }, []);

  function tocar() {
    const a = audio.current;
    if (!a) return;
    if (!a.paused) return a.pause();
    setCargando(true);
    // Refused or interrupted by a pause: the events tell the rest.
    a.play().catch(() => setCargando(false));
  }

  function reintentar() {
    setFallo(false);
    audio.current?.load();
  }

  function soltar() {
    if (arrastre === null) return;
    if (audio.current) audio.current.currentTime = arrastre;
    setPosicion(arrastre);
    setArrastre(null);
  }

  const total = Number.isFinite(duracion) ? duracion : 0;
  const actual = arrastre ?? posicion;

  return (
    <section aria-label="Reproductor" data-sonando={sonando || undefined} className="reproductor grano relative mt-7 overflow-hidden rounded-[28px] bg-oscuro px-5 pb-6 pt-8 text-crema sm:px-8">
      <audio
        ref={audio}
        src={`${AUDIO}?v=${encodeURIComponent(version)}`}
        preload="metadata"
        onLoadedMetadata={(e) => setDuracion(e.currentTarget.duration)}
        onDurationChange={(e) => setDuracion(e.currentTarget.duration)}
        onTimeUpdate={(e) => setPosicion(e.currentTarget.currentTime)}
        onPlay={() => setSonando(true)}
        onPlaying={() => {
          setCargando(false);
          if (anotada.current) return;
          anotada.current = true;
          marcarEscucha().catch(() => {
            anotada.current = false;
          });
        }}
        onWaiting={() => setCargando(true)}
        onCanPlay={() => setCargando(false)}
        onPause={() => {
          setSonando(false);
          setCargando(false);
        }}
        onEnded={() => setSonando(false)}
        onError={() => {
          setFallo(true);
          setSonando(false);
          setCargando(false);
        }}
      />

      <div aria-hidden className="aura mx-auto">
        <span className="aura-anillo aura-3" />
        <span className="aura-anillo aura-2" />
        <span className="aura-anillo aura-1" />
        <span className="aura-luna" />
      </div>

      {fallo ? (
        <div role="alert" className="relative mt-6 text-center">
          <p className="text-sm font-medium">No pudimos cargar el audio. Revisá tu conexión y probá de nuevo.</p>
          <button type="button" onClick={reintentar} className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-full bg-crema px-6 text-sm font-semibold text-tinta">
            <RotateCcw aria-hidden className="h-4 w-4" /> Probar de nuevo
          </button>
        </div>
      ) : (
        <>
          <div className="relative mt-6">
            <input
              type="range"
              className="barra-audio"
              aria-label="Avance del audio"
              aria-valuetext={`${escribir(actual)} de ${escribir(duracion)}`}
              min={0}
              max={total || 1}
              step={1}
              value={Math.min(actual, total || 1)}
              disabled={!total}
              style={{ "--avance": `${total ? (actual / total) * 100 : 0}%` } as CSSProperties}
              onChange={(e) => setArrastre(Number(e.target.value))}
              onPointerUp={soltar}
              onPointerCancel={soltar}
              onKeyUp={soltar}
              onBlur={soltar}
            />
            <div className="flex justify-between text-[13px] tabular-nums text-cielo">
              <span>{escribir(actual)}</span>
              <span>{escribir(duracion)}</span>
            </div>
          </div>

          <div className="relative mt-3 flex justify-center">
            <button type="button" onClick={tocar} aria-label={sonando ? "Pausar" : "Reproducir"} className="boton-play">
              {cargando ? (
                <LoaderCircle aria-hidden className="h-8 w-8 motion-safe:animate-spin" />
              ) : sonando ? (
                <Pause aria-hidden className="h-8 w-8" fill="currentColor" />
              ) : (
                <Play aria-hidden className="ml-1 h-8 w-8" fill="currentColor" />
              )}
            </button>
          </div>
        </>
      )}

      <div className="relative mt-5 flex justify-center">
        <a href={`${AUDIO}?descargar=1`} download className="boton-descarga">
          <Download aria-hidden className="h-4 w-4" /> Descargar
        </a>
      </div>
    </section>
  );
}
