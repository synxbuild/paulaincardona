"use client";

import { useActionState } from "react";
import { registrarAlWebinar, type EstadoRegistro } from "@/app/registro-webinar/acciones";
import { BOTON } from "./contenido";

const PREFIJOS = [
  { valor: "+54", pais: "AR" },
  { valor: "+56", pais: "CL" },
  { valor: "+57", pais: "CO" },
  { valor: "+52", pais: "MX" },
  { valor: "+34", pais: "ES" },
  { valor: "", pais: "Otro" },
];

const campoBase =
  "mt-1.5 rounded-lg border border-tinta bg-white p-3.5 text-base font-normal tracking-normal outline-none transition focus:ring-2 focus:ring-acento/30";
const campo = `${campoBase} w-full`;

const inicial: EstadoRegistro = { error: "" };

export function FormularioRegistro() {
  const [estado, enviar, enviando] = useActionState(registrarAlWebinar, inicial);
  const v = estado.valores;

  return (
    <form action={enviar} className="flex flex-col gap-3.5">
      <label className="block">
        <span className="block text-[13px] font-semibold uppercase tracking-[0.1em]">Nombre</span>
        <input name="nombre" required autoComplete="given-name" defaultValue={v?.nombre} className={campo} placeholder="Tu nombre" />
      </label>

      <label className="block">
        <span className="block text-[13px] font-semibold uppercase tracking-[0.1em]">Email</span>
        <input name="email" type="email" required autoComplete="email" defaultValue={v?.email} className={campo} placeholder="tu@email.com" />
      </label>

      <div>
        <span className="block text-[13px] font-semibold uppercase tracking-[0.1em]">WhatsApp</span>
        <div className="flex gap-2">
          <select
            name="prefijo"
            aria-label="País del WhatsApp"
            defaultValue={v?.prefijo ?? "+54"}
            className={`${campoBase} w-28 shrink-0 px-2`}
          >
            {PREFIJOS.map((p) => (
              <option key={p.pais} value={p.valor}>
                {p.valor ? `${p.pais} ${p.valor}` : p.pais}
              </option>
            ))}
          </select>
          <input
            name="whatsapp"
            type="tel"
            required
            autoComplete="tel-national"
            inputMode="tel"
            defaultValue={v?.whatsapp}
            className={`${campo} min-w-0`}
            placeholder="Tu número"
          />
        </div>
        <span className="mt-1.5 block text-xs text-gris">Si eliges «Otro», escríbelo con el código de tu país.</span>
      </div>

      {estado.error && (
        <p role="alert" className="rounded-lg bg-acento/10 px-4 py-2 text-sm font-medium text-acento">
          {estado.error}
        </p>
      )}

      <button
        type="submit"
        disabled={enviando}
        className="mt-2 w-full cursor-pointer rounded-[10px] bg-acento p-5 text-[15px] font-semibold uppercase tracking-[0.1em] text-white transition hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
      >
        {enviando ? "Reservando tu lugar…" : BOTON}
      </button>
    </form>
  );
}
