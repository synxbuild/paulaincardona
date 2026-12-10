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
  "rounded-xl border border-tinta/20 bg-papel px-4 py-3 text-base outline-none transition focus:border-acento focus:ring-2 focus:ring-acento/20";
const campo = `${campoBase} w-full`;

const inicial: EstadoRegistro = { error: "" };

export function FormularioRegistro() {
  const [estado, enviar, enviando] = useActionState(registrarAlWebinar, inicial);
  const v = estado.valores;

  return (
    <form action={enviar} className="space-y-4" noValidate={false}>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Nombre</span>
        <input name="nombre" required autoComplete="given-name" defaultValue={v?.nombre} className={campo} placeholder="Tu nombre" />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Email</span>
        <input name="email" type="email" required autoComplete="email" defaultValue={v?.email} className={campo} placeholder="tu@email.com" />
      </label>

      <div>
        <span className="mb-1 block text-sm font-semibold">WhatsApp</span>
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
      </div>

      {estado.error && (
        <p role="alert" className="rounded-lg bg-acento/10 px-4 py-2 text-sm font-medium text-acento">
          {estado.error}
        </p>
      )}

      <button
        type="submit"
        disabled={enviando}
        className="w-full rounded-full bg-acento px-8 py-4 text-base font-semibold uppercase tracking-wider text-papel shadow-[0_6px_0_0_rgba(27,23,20,0.85)] transition hover:-translate-y-0.5 active:translate-y-1 active:shadow-none disabled:opacity-60 md:text-lg"
      >
        {enviando ? "Reservando tu lugar…" : BOTON}
      </button>
    </form>
  );
}
