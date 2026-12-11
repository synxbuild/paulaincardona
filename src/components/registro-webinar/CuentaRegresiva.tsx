"use client";

import { Fragment, useSyncExternalStore } from "react";
import { EVENTO, MENU } from "./contenido";

const INICIO = Math.floor(Date.parse(EVENTO.inicioISO) / 1000);

function suscribir(avisar: () => void) {
  const id = setInterval(avisar, 1000);
  return () => clearInterval(id);
}
const ahora = () => Math.floor(Date.now() / 1000);
// En el servidor no hay hora del visitante: se muestran guiones hasta que carga.
const enServidor = () => null;

const dos = (n: number) => String(n).padStart(2, "0");

/** Contador del menú: cajitas oscuras tipo reloj, separadores en bordó y cada número entra suave al cambiar. */
export function CuentaRegresiva() {
  const segundosAhora = useSyncExternalStore(suscribir, ahora, enServidor);
  const resta = segundosAhora === null ? null : Math.max(0, INICIO - segundosAhora);

  const unidades = [
    { etiqueta: "días", valor: resta === null ? null : Math.floor(resta / 86400) },
    { etiqueta: "horas", valor: resta === null ? null : Math.floor((resta % 86400) / 3600) },
    { etiqueta: "min", valor: resta === null ? null : Math.floor((resta % 3600) / 60) },
    { etiqueta: "seg", valor: resta === null ? null : resta % 60 },
  ];

  return (
    <div className="flex shrink-0 items-center gap-3" role="timer" aria-label="Cuenta regresiva para el directo">
      <span className="hidden text-right text-[10px] font-semibold uppercase leading-tight tracking-[0.16em] text-gris lg:block">
        {MENU.contador[0]}
        <br />
        {MENU.contador[1]}
      </span>
      <div className="flex items-start gap-0.5 sm:gap-1">
        {unidades.map((u, i) => (
          <Fragment key={u.etiqueta}>
            {i > 0 && (
              <span aria-hidden className="pt-1.5 font-display text-sm font-black leading-none text-acento sm:pt-2.5 sm:text-base">
                :
              </span>
            )}
            <div className="flex flex-col items-center">
              <span className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-md bg-gradient-to-b from-[#2c3644] to-oscuro font-display text-[15px] font-black tabular-nums text-papel shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_4px_10px_rgba(28,36,48,0.25)] sm:h-10 sm:w-11 sm:rounded-lg sm:text-lg">
                {/* Línea al medio, como las tarjetas de un reloj de paletas */}
                <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-black/35" />
                <span key={u.valor ?? "--"} className="cae relative">
                  {u.valor === null ? "--" : dos(u.valor)}
                </span>
              </span>
              <span className="mt-1 text-[8px] font-semibold uppercase tracking-[0.1em] text-gris sm:text-[9px] sm:tracking-[0.14em]">
                {u.etiqueta}
              </span>
            </div>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
