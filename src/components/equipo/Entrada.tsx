"use client";

import { useActionState } from "react";
import { entrar, type EstadoEntrada } from "@/app/equipo/acciones";
import { Logo } from "@/components/registro-webinar/ui";
import { ENTRADA } from "./contenido";

const inicial: EstadoEntrada = {};

/** The door of the panel: one password shared by the team. */
export function Entrada({ configurado }: { configurado: boolean }) {
  const [estado, enviar, enviando] = useActionState(entrar, inicial);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[26rem] flex-col justify-center px-5 py-12">
      <Logo bajada={false} />
      <h1 className="mt-8 font-display text-3xl font-black tracking-[-0.02em]">{ENTRADA.titulo}</h1>
      <p className="mt-2 text-texto">{ENTRADA.texto}</p>
      {configurado ? (
        <form action={enviar} className="mt-6 flex flex-col gap-3 rounded-[14px] border border-tinta bg-papel p-5">
          <label className="block">
            <span className="block text-sm font-semibold">{ENTRADA.campo}</span>
            <input
              name="clave"
              type="password"
              required
              autoComplete="current-password"
              className="mt-1.5 w-full rounded-lg border border-tinta bg-white px-3.5 py-3 text-base outline-none focus:ring-2 focus:ring-acento/30"
            />
          </label>
          {estado.error && (
            <p role="alert" className="rounded-lg bg-acento/10 px-3.5 py-2 text-sm font-medium text-acento">
              {estado.error}
            </p>
          )}
          <button
            type="submit"
            disabled={enviando}
            className="rounded-lg bg-acento px-4 py-3.5 font-semibold text-white transition-[filter] hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
          >
            {enviando ? ENTRADA.entrando : ENTRADA.boton}
          </button>
        </form>
      ) : (
        <p role="status" className="mt-6 rounded-[14px] border border-tinta bg-papel p-5 font-medium">
          {ENTRADA.sinConfigurar}
        </p>
      )}
    </main>
  );
}
