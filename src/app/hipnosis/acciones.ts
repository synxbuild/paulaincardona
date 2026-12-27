"use server";

import { refresh } from "next/cache";
import { pideRevision, revisarEnvio, VERSION_CONSENTIMIENTO, type CampoId } from "@/components/hipnosis/preguntas";
import { actualizarFila, asegurarFila, buscarFila } from "@/lib/hipnosis";
import { buscarAlumna, resolverFila } from "@/lib/hipnosis-alumnas";
import { marcaDe, quienEscucha } from "@/lib/hipnosis-sesion";

export type ResultadoEnvio = { ok: true } | { ok: false; error: string; falta?: CampoId };

const NO_SE_PUDO = "No pudimos guardar tus respuestas. Probá de nuevo en un rato: lo que escribiste sigue acá.";
const SIN_LINK = "Volvé a abrir tu link personal y enviá de nuevo. Lo que escribiste sigue acá.";

/** Saves her form, once. «marca» says which student the page was showing: another link may have been opened since. */
export async function enviarFormulario(marca: string, crudo: unknown): Promise<ResultadoEnvio> {
  const quien = await quienEscucha();
  if (!quien || typeof marca !== "string" || marcaDe(quien.clave) !== marca) return { ok: false, error: SIN_LINK };
  if (quien.equipo) return { ok: false, error: "Estás viendo la página como equipo: no se puede enviar por ella." };
  const revisado = revisarEnvio(crudo);
  if (!revisado.ok) return revisado;

  const alumna = await buscarAlumna(quien.clave);
  if (!alumna.ok || !alumna.datos) return { ok: false, error: NO_SE_PUDO };
  const { datos } = alumna;
  if (datos.fila?.bloqueada) return { ok: false, error: NO_SE_PUDO };
  const fila = datos.fila
    ? ({ ok: true, datos: datos.fila } as const)
    : await asegurarFila({
        clave: datos.clave,
        lead_id: datos.lead?.id ?? null,
        email: datos.email,
        nombre: datos.lead?.nombre ?? revisado.valores.nombre,
        ticket: null,
      });
  if (!fila.ok) return { ok: false, error: NO_SE_PUDO };

  const { valores } = revisado;
  const guardada = await actualizarFila(
    fila.datos.clave,
    {
      respuestas: { ...valores, consentimientoVersion: VERSION_CONSENTIMIENTO },
      respondida_en: new Date().toISOString(),
      revisar: pideRevision(valores.salud),
    },
    // Sending twice changes nothing: the first answers stay.
    "&respondida_en=is.null",
  );
  if (!guardada) {
    const actual = await buscarFila("clave", fila.datos.clave);
    if (!actual.ok || !actual.datos?.respondida_en) return { ok: false, error: NO_SE_PUDO };
  }
  refresh();
  return { ok: true };
}

/** Her first play. Not noted when the team listens. */
export async function marcarEscucha(): Promise<void> {
  const quien = await quienEscucha();
  if (!quien || quien.equipo) return;
  const suya = await resolverFila(quien.clave);
  const fila = suya.ok ? suya.datos.fila : null;
  if (fila?.enviada_en && !fila.escuchada_en && !fila.bloqueada) {
    await actualizarFila(fila.clave, { escuchada_en: new Date().toISOString() }, "&escuchada_en=is.null");
  }
}
