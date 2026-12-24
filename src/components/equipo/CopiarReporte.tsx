"use client";

import { useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import type { Lead } from "./lead";
import { ALTO, BOTON_CLARO, CAMPO } from "./piezas";
import { reporteInstagram } from "./reporte-instagram";

/** Copies the Instagram report, written for WhatsApp: today's, or from a chosen day until now. «hoy» comes from the server (Argentina). */
export function CopiarReporte({ leads, hoy }: { leads: Lead[]; hoy: string }) {
  const [desde, setDesde] = useState("");
  const [aviso, setAviso] = useState("");
  const reloj = useRef<number | undefined>(undefined);

  async function copiar(dia: string) {
    const ok = await navigator.clipboard.writeText(reporteInstagram(leads, dia, hoy)).then(
      () => true,
      () => false,
    );
    setAviso(ok ? "Copiado" : "No se pudo copiar. Probá de nuevo.");
    window.clearTimeout(reloj.current);
    reloj.current = window.setTimeout(() => setAviso(""), 2500);
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <button type="button" onClick={() => void copiar(hoy)} className={BOTON_CLARO}>
        <Copy aria-hidden className="h-4 w-4" /> Copiar reporte de hoy
      </button>
      <label className="min-w-0">
        <span className="mb-1 block text-sm text-slate-600">Desde</span>
        <input type="date" max={hoy} value={desde} onChange={(e) => setDesde(e.target.value)} className={`${CAMPO} ${ALTO}`} />
      </label>
      <button type="button" disabled={!desde || desde > hoy} onClick={() => void copiar(desde)} className={`${BOTON_CLARO} disabled:opacity-50`}>
        <Copy aria-hidden className="h-4 w-4" /> Copiar reporte
      </button>
      <p role="status" className="flex items-center gap-1.5 text-sm font-medium text-emerald-800 empty:hidden">
        {aviso && aviso === "Copiado" && <Check aria-hidden className="h-4 w-4" />}
        {aviso}
      </p>
    </div>
  );
}
