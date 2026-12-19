"use client";

import { useActionState } from "react";
import { entrar, type EstadoEntrada } from "@/app/equipo/acciones";
import { ENTRADA, MIEMBROS } from "./contenido";
import { BOTON, CAMPO } from "./piezas";

const inicial: EstadoEntrada = {};

/** The door of the panel: who is coming in, and the password the team shares. */
export function Entrada({ configurado }: { configurado: boolean }) {
  const [estado, enviar, enviando] = useActionState(entrar, inicial);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-4 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">{ENTRADA.titulo}</h1>
      <p className="mt-1 text-slate-600">{ENTRADA.texto}</p>
      {configurado ? (
        <form action={enviar} className="mt-6 space-y-5 rounded-xl border border-slate-200 bg-white p-5">
          <fieldset>
            <legend className="text-sm font-medium">{ENTRADA.quien}</legend>
            {/* The key brings back the choice after a wrong password: React empties the form. */}
            <div key={estado.quien} className="mt-2 grid grid-cols-2 gap-2">
              {Object.entries(MIEMBROS).map(([id, nombre]) => (
                <label
                  key={id}
                  className="relative flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 text-sm font-medium transition-colors hover:bg-slate-50 has-checked:border-blue-600 has-checked:bg-blue-50 has-checked:text-blue-800 has-focus-visible:ring-2 has-focus-visible:ring-blue-600/30"
                >
                  <input type="radio" name="quien" value={id} required defaultChecked={estado.quien === id} className="sr-only" />
                  {nombre}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block">
            <span className="text-sm font-medium">{ENTRADA.campo}</span>
            <input name="clave" type="password" required autoComplete="current-password" className={`${CAMPO} mt-2 min-h-11`} />
          </label>
          {estado.error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
              {estado.error}
            </p>
          )}
          <button type="submit" disabled={enviando} className={`${BOTON} w-full bg-blue-600 text-white hover:bg-blue-700`}>
            {enviando ? ENTRADA.entrando : ENTRADA.boton}
          </button>
        </form>
      ) : (
        <p role="status" className="mt-6 rounded-xl border border-slate-200 bg-white p-5 font-medium">
          {ENTRADA.sinConfigurar}
        </p>
      )}
    </main>
  );
}
