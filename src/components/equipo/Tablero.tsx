"use client";

import { useDeferredValue, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LogOut, RefreshCw, Search } from "lucide-react";
import { salir } from "@/app/equipo/acciones";
import type { Camino } from "@/components/aplicar/preguntas";
import type { FichaGuardada } from "@/lib/panel";
import { Aplicacion } from "./Aplicacion";
import { CAMINOS, ESTADOS, PANEL, type Estado } from "./contenido";

export type FichaVisible = FichaGuardada & {
  /** Date and time in Argentina, already written. */
  cuando: string;
  /** Link to her WhatsApp chat. */
  chat: string;
};

type Filtro = Camino | "todas";

/** Lower case and without accents, so «Maria» finds «María». */
function plano(texto: string) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function coincide(ficha: FichaVisible, busqueda: string) {
  if (!busqueda) return true;
  if (plano(`${ficha.nombre} ${ficha.email} ${ficha.codigo}`).includes(busqueda)) return true;
  const numeros = busqueda.replace(/\D/g, "");
  return numeros.length >= 4 && ficha.telefono.replace(/\D/g, "").includes(numeros);
}

/** The list of applications, with its filters. Searching stays in the browser: names never go in the address. */
export function Tablero({ fichas, completo }: { fichas: FichaVisible[] | null; completo: boolean }) {
  const router = useRouter();
  const [actualizando, actualizar] = useTransition();
  const [camino, setCamino] = useState<Filtro>("todas");
  const [estado, setEstado] = useState<Estado | "">("");
  const [texto, setTexto] = useState("");
  const busqueda = plano(useDeferredValue(texto).trim());

  const todas = fichas ?? [];
  const visibles = todas.filter(
    (f) => (camino === "todas" || f.camino === camino) && (!estado || f.estado === estado) && coincide(f, busqueda),
  );
  const filtros: [Filtro, string][] = [["todas", PANEL.todas], ...(Object.entries(CAMINOS) as [Camino, string][])];

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-20 pt-6 sm:px-6 sm:pt-10">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <h1 className="font-display text-3xl font-black tracking-[-0.02em] sm:text-4xl">{PANEL.titulo}</h1>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => actualizar(() => router.refresh())}
            disabled={actualizando}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-tinta bg-papel px-4 text-sm font-semibold transition-colors hover:bg-white disabled:opacity-60"
          >
            <RefreshCw aria-hidden className={`h-4 w-4 ${actualizando ? "motion-safe:animate-spin" : ""}`} />
            {PANEL.actualizar}
          </button>
          <form action={salir}>
            <button
              type="submit"
              aria-label={PANEL.salir}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-gris transition-colors hover:text-tinta"
            >
              <LogOut aria-hidden className="h-4 w-4" />
              <span className="hidden sm:inline">{PANEL.salir}</span>
            </button>
          </form>
        </div>
      </header>

      <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {filtros.map(([id, nombre]) => (
          <button
            key={id}
            type="button"
            aria-pressed={camino === id}
            onClick={() => setCamino(id)}
            className="rounded-xl border border-linea bg-papel px-4 py-3 text-left transition-colors hover:border-tinta aria-pressed:border-tinta aria-pressed:bg-tinta aria-pressed:text-white"
          >
            <span className="block font-display text-2xl font-black tabular-nums leading-none">
              {id === "todas" ? todas.length : todas.filter((f) => f.camino === id).length}
            </span>
            <span className="mt-1.5 block text-sm font-medium">{nombre}</span>
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label className="relative grow">
          <span className="sr-only">{PANEL.buscar}</span>
          <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gris" />
          <input
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={PANEL.buscar}
            className="min-h-12 w-full rounded-xl border border-linea bg-white pl-10 pr-3 text-base outline-none placeholder:text-gris focus:border-tinta focus:ring-2 focus:ring-acento/20"
          />
        </label>
        <label>
          <span className="sr-only">{PANEL.estado}</span>
          <select
            value={estado}
            onChange={(e) => setEstado(e.target.value as Estado | "")}
            className="min-h-12 w-full rounded-xl border border-linea bg-white px-3 text-base outline-none focus:border-tinta focus:ring-2 focus:ring-acento/20"
          >
            <option value="">{PANEL.todosLosEstados}</option>
            {Object.entries(ESTADOS).map(([id, nombre]) => (
              <option key={id} value={id}>
                {nombre}
              </option>
            ))}
          </select>
        </label>
      </div>

      {visibles.length > 0 ? (
        <ul className="mt-4 divide-y divide-linea overflow-hidden rounded-xl border border-linea bg-papel">
          {visibles.map((ficha) => (
            <Aplicacion key={ficha.id} ficha={ficha} />
          ))}
        </ul>
      ) : (
        <p role="status" className="mt-4 rounded-xl border border-linea bg-papel px-5 py-10 text-center text-texto">
          {!fichas ? PANEL.sinConexion : todas.length === 0 ? PANEL.vacio : PANEL.sinResultados}
        </p>
      )}
      {!completo && <p className="mt-3 text-sm text-gris">{PANEL.tope}</p>}
    </main>
  );
}
