"use client";

import { useSyncExternalStore } from "react";
import { EVENTO } from "./contenido";

const INICIO = Math.floor(Date.parse(EVENTO.inicioISO) / 1000);

function suscribir(avisar: () => void) {
  const id = setInterval(avisar, 1000);
  return () => clearInterval(id);
}
const ahora = () => Math.floor(Date.now() / 1000);
// En el servidor no hay hora del visitante: se muestran guiones hasta que carga.
const enServidor = () => null;

const dos = (n: number) => String(n).padStart(2, "0");

export function CuentaRegresiva() {
  const segundosAhora = useSyncExternalStore(suscribir, ahora, enServidor);
  const resta = segundosAhora === null ? null : Math.max(0, INICIO - segundosAhora);

  const unidades = [
    { etiqueta: "días", valor: resta === null ? null : Math.floor(resta / 86400) },
    { etiqueta: "horas", valor: resta === null ? null : Math.floor((resta % 86400) / 3600) },
    { etiqueta: "minutos", valor: resta === null ? null : Math.floor((resta % 3600) / 60) },
    { etiqueta: "segundos", valor: resta === null ? null : resta % 60 },
  ];

  return (
    <div className="flex justify-center gap-2 sm:gap-4" aria-label="Cuenta regresiva para el directo">
      {unidades.map((u) => (
        <div
          key={u.etiqueta}
          className="flex w-[4.5rem] flex-col items-center rounded-2xl border border-tinta/15 bg-papel py-3 shadow-sm sm:w-24"
        >
          <span className="font-display text-3xl font-bold tabular-nums sm:text-4xl">
            {u.valor === null ? "--" : dos(u.valor)}
          </span>
          <span className="mt-1 text-[10px] uppercase tracking-[0.2em] text-tinta/60 sm:text-xs">
            {u.etiqueta}
          </span>
        </div>
      ))}
    </div>
  );
}
