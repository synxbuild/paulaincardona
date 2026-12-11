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

/** `compacta`: small version that fits in the sticky menu next to the logo. */
export function CuentaRegresiva({ compacta = false }: { compacta?: boolean }) {
  const segundosAhora = useSyncExternalStore(suscribir, ahora, enServidor);
  const resta = segundosAhora === null ? null : Math.max(0, INICIO - segundosAhora);

  const unidades = [
    { etiqueta: "días", valor: resta === null ? null : Math.floor(resta / 86400) },
    { etiqueta: "horas", valor: resta === null ? null : Math.floor((resta % 86400) / 3600) },
    { etiqueta: "min", valor: resta === null ? null : Math.floor((resta % 3600) / 60) },
    { etiqueta: "seg", valor: resta === null ? null : resta % 60 },
  ];

  const estilos = compacta
    ? {
        fila: "flex gap-1 sm:gap-1.5",
        caja: "flex w-9 flex-col items-center rounded-md border border-tinta py-1 sm:w-11 sm:rounded-lg sm:py-1.5",
        numero: "font-display text-base font-black leading-none tabular-nums sm:text-xl",
        etiqueta: "mt-0.5 text-[8px] uppercase tracking-[0.08em] text-[#5e5852] sm:text-[9px] sm:tracking-[0.12em]",
      }
    : {
        fila: "flex justify-center gap-2.5 sm:gap-3",
        caja: "flex w-[4.5rem] flex-col items-center rounded-[10px] border border-tinta py-3 sm:w-20",
        numero: "font-display text-[2rem] font-black leading-none tabular-nums",
        etiqueta: "mt-1.5 text-[11px] uppercase tracking-[0.16em] text-[#5e5852]",
      };

  return (
    <div className={estilos.fila} aria-label="Cuenta regresiva para el directo">
      {unidades.map((u) => (
        <div key={u.etiqueta} className={estilos.caja}>
          <span className={estilos.numero}>{u.valor === null ? "--" : dos(u.valor)}</span>
          <span className={estilos.etiqueta}>{u.etiqueta}</span>
        </div>
      ))}
    </div>
  );
}
