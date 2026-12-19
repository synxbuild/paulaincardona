"use client";

import { useSyncExternalStore } from "react";
import { esCloser, type Closer } from "./contenido";

/** «todo»: someone who looks after the whole team. */
export type Perfil = Closer | "todo";

const CLAVE = "equipo:perfil";
const CAMBIO = "equipo:perfil";

function escuchar(avisar: () => void) {
  window.addEventListener(CAMBIO, avisar);
  window.addEventListener("storage", avisar);
  return () => {
    window.removeEventListener(CAMBIO, avisar);
    window.removeEventListener("storage", avisar);
  };
}

/** If the browser keeps nothing (private window), the choice lasts while the page is open. */
let enMemoria: string | null = null;

function leer(): Perfil | null {
  let guardado = enMemoria;
  try {
    guardado = window.localStorage.getItem(CLAVE) ?? enMemoria;
  } catch {}
  return guardado === "todo" || esCloser(guardado) ? guardado : null;
}

export function elegirPerfil(perfil: Perfil | null) {
  enMemoria = perfil;
  try {
    if (perfil) window.localStorage.setItem(CLAVE, perfil);
    else window.localStorage.removeItem(CLAVE);
  } catch {}
  window.dispatchEvent(new Event(CAMBIO));
}

/**
 * Who is using this browser. It only decides what is shown first: the password is the same for the whole
 * team and everyone can see every lead. Null: not chosen yet; undefined: not known yet (server).
 */
export function usePerfil(): Perfil | null | undefined {
  return useSyncExternalStore<Perfil | null | undefined>(escuchar, leer, () => undefined);
}

/** The closer whose leads go first, if this is one. */
export const closerDelPerfil = (perfil: Perfil | null | undefined): Closer | null => (perfil && perfil !== "todo" ? perfil : null);

/** Hers, or of nobody yet: a lead without a closer is everyone's business. */
export const leToca = (lead: { asignada: Closer | null }, mio: Closer | null) => !mio || !lead.asignada || lead.asignada === mio;
