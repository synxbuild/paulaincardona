import { Headphones, Moon, Car } from "lucide-react";
import { Estrella, Logo } from "@/components/registro-webinar/ui";
import { conTrato, type Trato } from "@/lib/trato";
import { AVISOS, LISTO, PREPARANDO, SIN_LINK } from "./contenido";
import { Reproductor } from "./Reproductor";

/** The column of every state: logo on top, one thing in the middle. */
export function Hoja({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[34rem] flex-col px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))]">
      <div className="flex justify-center">
        <Logo bajada={false} />
      </div>
      {children}
    </main>
  );
}

function Mensaje({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <Hoja>
      <div className="entra-suave my-auto py-12 text-center">
        <Estrella className="mx-auto h-6 w-6 text-acento" />
        <h1 className="mt-4 text-balance font-display text-[2rem] font-black leading-[1.05] tracking-[-0.02em] sm:text-[2.5rem]">{titulo}</h1>
        {children}
      </div>
    </Hoja>
  );
}

const PARRAFO = "mx-auto mt-4 max-w-[34ch] text-pretty leading-relaxed text-texto";

export function SinLink() {
  return (
    <Mensaje titulo={SIN_LINK.titulo}>
      <p className={PARRAFO}>{SIN_LINK.texto}</p>
      <p className="mx-auto mt-6 max-w-[34ch] text-sm text-gris">{SIN_LINK.ayuda}</p>
    </Mensaje>
  );
}

export function Aviso({ equipo, sinTabla }: { equipo: boolean; sinTabla: boolean }) {
  return (
    <Mensaje titulo="Estamos preparando tu página">
      <p className={PARRAFO}>Probá de nuevo en un rato. Tu link sigue siendo el mismo.</p>
      {equipo && sinTabla && (
        <p role="alert" className="mx-auto mt-6 max-w-[34ch] rounded-lg bg-acento/10 px-4 py-3 text-sm font-medium text-acento">
          Aviso para el equipo: falta crear la tabla de hipnosis (supabase/hipnosis.sql).
        </p>
      )}
    </Mensaje>
  );
}

export function Preparando({ nombre, revisar }: { nombre: string; revisar: boolean }) {
  return (
    <Mensaje titulo={PREPARANDO.titulo}>
      <p className={PARRAFO}>
        {nombre && `${nombre}, `}
        {nombre ? PREPARANDO.texto.charAt(0).toLowerCase() + PREPARANDO.texto.slice(1) : PREPARANDO.texto}
      </p>
      {revisar && <p className={PARRAFO}>{PREPARANDO.revisar}</p>}
      <p className="mt-6 text-sm font-medium text-gris">{PREPARANDO.volver}</p>
    </Mensaje>
  );
}

const ICONOS = [Headphones, Moon, Car];

export function Listo({ nombre, trato, equipo, version }: { nombre: string; trato: Trato; equipo: boolean; version: string }) {
  return (
    <Hoja>
      <div className="entra-suave pt-7 text-center">
        <h1 className="text-balance font-display text-[2rem] font-black leading-[1.05] tracking-[-0.02em] sm:text-[2.5rem]">
          {nombre ? `${nombre}, tu hipnosis está lista` : LISTO.titulo}
        </h1>
        <p className="mx-auto mt-3 max-w-[34ch] text-pretty leading-relaxed text-texto">{LISTO.texto}</p>
        {equipo && <p className="mx-auto mt-3 w-fit rounded-full bg-tinta px-3 py-1 text-xs font-semibold text-white">Vista del equipo: no cuenta como escucha</p>}
      </div>
      <Reproductor version={version} />
      <ul className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-2">
        {LISTO.consejos.map((texto, i) => {
          const Icono = ICONOS[i] ?? Headphones;
          return (
            <li key={texto} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-gris">
              <Icono aria-hidden className="h-4 w-4 text-acento" strokeWidth={2} />
              {texto}
            </li>
          );
        })}
      </ul>
      <section aria-labelledby="avisos" className="mt-8 border-t border-linea pt-6">
        <h2 id="avisos" className="font-display text-lg font-bold">
          {AVISOS.titulo}
        </h2>
        <ul className="mt-3 space-y-2.5 text-[14px] leading-relaxed text-texto">
          {conTrato(AVISOS.lineas, trato).map((linea) => (
            <li key={linea} className="flex gap-2.5">
              <Estrella className="mt-1 h-3 w-3 text-acento" />
              <span>{linea}</span>
            </li>
          ))}
        </ul>
      </section>
    </Hoja>
  );
}
