"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Globe } from "lucide-react";
import { AR, BO, BR, CL, CO, CR, CU, DO, EC, ES, GT, HN, MX, NI, PA, PE, PR, PY, SV, US, UY, VE } from "country-flag-icons/react/3x2";
import { registrarAlWebinar, type EstadoRegistro } from "@/app/registro-webinar/acciones";
import { SierraCampos, recordarPersona } from "@/components/sierra-tracking";
import { BOTON } from "./contenido";
import { OTRO, PAISES, PAIS_INICIAL, bandera, buscarPais } from "./paises";

// Banderas dibujadas (SVG): se ven igual en todos lados, también en Windows, que no dibuja las banderas en emoji.
const BANDERAS: Record<string, typeof AR> = { AR, BO, BR, CL, CO, CR, CU, DO, EC, ES, GT, HN, MX, NI, PA, PE, PR, PY, SV, US, UY, VE };

const campoBase =
  "mt-1.5 rounded-lg border border-tinta bg-white p-3.5 text-base font-normal tracking-normal outline-none transition focus:ring-2 focus:ring-acento/30";
const campo = `${campoBase} w-full`;

const inicial: EstadoRegistro = { error: "" };

export function FormularioRegistro() {
  const [estado, enviar, enviando] = useActionState(registrarAlWebinar, inicial);
  const v = estado.valores;
  const [pais, setPais] = useState(v?.pais ?? PAIS_INICIAL);
  const elegido = buscarPais(pais);
  const Bandera = elegido ? BANDERAS[elegido.iso] : undefined;
  // La URL completa donde se registra (con sus UTMs), para el webhook de atribución.
  const urlLanding = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (urlLanding.current) urlLanding.current.value = window.location.href;
  }, []);

  return (
    <form
      action={enviar}
      // Remembers who signed up, so their later click on the WhatsApp group is tied to them.
      onSubmit={(e) => recordarPersona(String(new FormData(e.currentTarget).get("email") ?? ""))}
      className="flex flex-col gap-3.5"
    >
      <input ref={urlLanding} type="hidden" name="landing_url" />
      <SierraCampos />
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
          {/* Se ve la bandera y el código; al tocar se abre la lista nativa con el nombre de cada país. */}
          <div className={`${campoBase} relative flex w-[7.5rem] shrink-0 items-center gap-1.5 px-3 focus-within:ring-2 focus-within:ring-acento/30`}>
            {Bandera ? (
              <Bandera aria-hidden className="h-[15px] w-[22px] shrink-0 rounded-[2px] shadow-[0_0_0_1px_rgba(28,36,48,0.12)]" />
            ) : (
              <Globe aria-hidden className="h-[18px] w-[22px] shrink-0 text-gris" strokeWidth={1.6} />
            )}
            <span aria-hidden className="flex-1 text-base tabular-nums">
              {elegido ? elegido.prefijo : "Otro"}
            </span>
            <ChevronDown aria-hidden className="h-4 w-4 shrink-0 text-gris" strokeWidth={1.8} />
            <select
              name="pais"
              aria-label="País del WhatsApp"
              value={pais}
              onChange={(e) => setPais(e.target.value)}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            >
              {PAISES.map((p) => (
                <option key={p.iso} value={p.iso}>
                  {`${bandera(p.iso)} ${p.nombre} (${p.prefijo})`}
                </option>
              ))}
              <option value={OTRO}>🌎 Otro país</option>
            </select>
          </div>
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
        <span className="mt-1.5 block text-xs text-gris">Si tu país no está, elegí «Otro país» y escribí el número con su código.</span>
      </div>

      {estado.error && (
        <p role="alert" className="rounded-lg bg-acento/10 px-4 py-2 text-sm font-medium text-acento">
          {estado.error}
        </p>
      )}

      <button
        type="submit"
        disabled={enviando}
        className={`group relative mt-2 flex w-full cursor-pointer items-center justify-center gap-3 overflow-hidden rounded-[10px] bg-gradient-to-br from-[#a12323] via-acento to-[#4a0909] p-5 text-[15px] font-semibold uppercase tracking-[0.1em] text-white shadow-[0_10px_24px_rgb(114_16_16/0.3)] ring-1 ring-inset ring-white/15 transition hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 disabled:cursor-wait disabled:opacity-60 ${enviando ? "" : "halo-acento"}`}
      >
        {/* Same treatment as BotonReserva: top highlight, sweeping shine and nudging arrow (paused while sending). */}
        <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/15 to-transparent" />
        {!enviando && (
          <span aria-hidden className="reflejo" />
        )}
        <span className="relative">{enviando ? "Reservando tu lugar…" : BOTON}</span>
        {!enviando && (
          <ArrowRight aria-hidden className="empuja relative h-5 w-5 shrink-0 transition group-hover:translate-x-1" strokeWidth={2.2} />
        )}
      </button>
    </form>
  );
}
