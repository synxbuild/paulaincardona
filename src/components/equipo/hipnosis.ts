// What the «Hipnosis» section of the panel and its server code share: types, checks and the text for the script.

import { OTRA, PREGUNTAS_HIPNOSIS, type Valores } from "@/components/hipnosis/preguntas";
import { AREAS, NIVELES, PERFILES, type AreaId, type NivelId } from "@/components/roadmap/perfiles";
import { conTrato, sugerirTrato, type Trato } from "@/lib/trato";
import type { Closer } from "./contenido";

/** The plans that include the hypnosis: from the USD 777 one up. */
export const TICKETS_CON_HIPNOSIS = ["777", "1997"] as const;
export type TicketConHipnosis = (typeof TICKETS_CON_HIPNOSIS)[number];
export const tieneHipnosis = (nivel: unknown): nivel is TicketConHipnosis => TICKETS_CON_HIPNOSIS.some((t) => t === nivel);

export const LARGO_GUION = 30_000;
/** A 20 minute MP3 weighs about 20 MB; this leaves room for a higher quality one. */
export const PESO_MAXIMO_AUDIO = 80 * 1024 * 1024;
export const RUTA_AUDIO = /^hipnosis\/[a-f0-9]{24}\/[a-z0-9]{1,20}\.mp3$/;

/** Her answers as saved: the form values plus when and which version of the consent she accepted. */
export type RespuestasHipnosis = Valores & { consentimientoVersion: string };

/** One row of public.hipnosis (supabase/hipnosis.sql). */
export type FilaHipnosis = {
  clave: string;
  lead_id: string | null;
  email: string;
  nombre: string;
  ticket: string | null;
  respuestas: RespuestasHipnosis | null;
  respondida_en: string | null;
  revisar: boolean;
  revisada_en: string | null;
  guion: string | null;
  guion_en: string | null;
  aprobado_en: string | null;
  audio_ruta: string | null;
  audio_en: string | null;
  enviada_en: string | null;
  enviada_por: "mail" | "manual" | null;
  escuchada_en: string | null;
  descargada_en: string | null;
  /** Her link is turned off. */
  bloqueada: boolean;
  agregada_a_mano: boolean;
  creada_en: string;
};

/** Her row as the list shows it: the answers and the script stay on the server until her profile is opened. */
export type EstadoHipnosis = Pick<
  FilaHipnosis,
  "respondida_en" | "revisar" | "revisada_en" | "aprobado_en" | "audio_en" | "enviada_en" | "enviada_por" | "escuchada_en" | "descargada_en" | "bloqueada"
> & { hayAudio: boolean; prioridad: boolean; nombreElegido: string };

/** What the open profile adds. */
export type DetalleHipnosis = Pick<FilaHipnosis, "respuestas" | "guion">;

/** One student of the list, as the panel shows her. */
export type AlumnaPanel = {
  clave: string;
  leadId: string | null;
  nombre: string;
  email: string;
  ticket: TicketConHipnosis | null;
  closer: Closer | null;
  telefono: string;
  agregadaAMano: boolean;
  /** She has a row but the panel has no sale of USD 777 or more for her. */
  sinVenta: boolean;
  /** Her personal link. Null when ROADMAP_SECRET is missing. */
  link: string | null;
  /** Opaque: what goes in the panel URLs, and the folder of her audio in the Blob store. */
  id: string;
  fila: EstadoHipnosis | null;
};

export const porRevisar = (a: AlumnaPanel) => Boolean(a.fila?.revisar && !a.fila.revisada_en);
export const prioritaria = (a: AlumnaPanel) => porRevisar(a) && Boolean(a.fila?.prioridad);

export const FILTROS = [
  ["todas", "Todas", () => true],
  ["sin-responder", "Sin responder", (a: AlumnaPanel) => !a.fila?.respondida_en],
  ["revisar", "Para revisar", porRevisar],
  ["sin-audio", "Respondió, falta el audio", (a: AlumnaPanel) => Boolean(a.fila?.respondida_en && !a.fila.hayAudio)],
  ["sin-enviar", "Con audio, falta enviar", (a: AlumnaPanel) => Boolean(a.fila?.hayAudio && !a.fila.enviada_en)],
  ["enviadas", "Enviadas", (a: AlumnaPanel) => Boolean(a.fila?.enviada_en)],
] as const satisfies readonly (readonly [string, string, (a: AlumnaPanel) => boolean])[];
export type Filtro = (typeof FILTROS)[number][0];

const titulo = (id: string) => PREGUNTAS_HIPNOSIS.find((p) => p.id === id)!;

/** An option id in words, resolved for how she wants to be addressed. */
function enPalabras(campo: string, ids: string[], trato: Trato, otra = ""): string {
  const pregunta = titulo(campo);
  const opciones = "opciones" in pregunta ? pregunta.opciones : [];
  return ids
    .map((id) => (id === OTRA ? otra : (opciones.find((o) => o.id === id)?.texto ?? id)))
    .map((texto) => conTrato(texto, trato))
    .join(", ");
}

export const tratoDe = (r: RespuestasHipnosis | null, nombre: string, trato: string): Trato =>
  r?.trato || (trato.toLowerCase().startsWith("m") ? "m" : trato ? "f" : sugerirTrato(nombre));

/** Her answers, one per question, ready to read. Health answers are apart (see saludEnPalabras). */
export function respuestasLegibles(r: RespuestasHipnosis): { pregunta: string; respuesta: string }[] {
  const trato = r.trato || "f";
  return PREGUNTAS_HIPNOSIS.filter((p) => p.id !== "salud" && p.id !== "consentimiento").map((p) => {
    const valor = r[p.id];
    const respuesta =
      p.tipo === "unica"
        ? enPalabras(p.id, [String(valor)], trato)
        : p.tipo === "sensaciones"
          ? enPalabras(p.id, r.sensacion, trato, r.sensacionOtra)
          : String(valor);
    return { pregunta: conTrato(p.titulo, trato), respuesta };
  });
}

export const saludEnPalabras = (r: RespuestasHipnosis) => enPalabras("salud", r.salud, r.trato || "f");

/**
 * What the team pastes in a chat to write the script: profile, how to address her and her answers.
 * Health answers, mail and consent are left out on purpose: they never leave the panel.
 */
export function datosParaGuion(r: RespuestasHipnosis): string {
  const trato = r.trato || "f";
  const area = AREAS[r.area as AreaId];
  const nivel = NIVELES[r.nivel as NivelId];
  const perfil = PERFILES[`${r.area as AreaId}-${r.nivel as NivelId}`];
  return conTrato(
    [
      "Datos para el guion de la hipnosis personalizada",
      "",
      `Nombre para nombrar: ${r.nombre}`,
      r.pronunciacion && `Se pronuncia: ${r.pronunciacion}`,
      `Trato: ${trato === "m" ? "masculino" : "femenino"}`,
      `Perfil: ${r.area}-${r.nivel}${area && nivel ? ` (${area.nombre} × ${nivel.nombre})` : ""}`,
      perfil && `Nombre del perfil: ${perfil.nombre}`,
      perfil && `Mantra: ${perfil.mantra}`,
      perfil && `Decisión: ${perfil.decision}`,
      "",
      `Deseo cumplido: ${r.deseo}`,
      `Escena: ${r.escena}`,
      `Lo que suelta y lo que quiere en su lugar: ${r.soltar}`,
      `Quiere sentirse: ${enPalabras("sensacion", r.sensacion, trato, r.sensacionOtra)}`,
      `Lugar seguro: ${r.lugar}`,
      `No nombrar: ${r.evitar || "nada en especial"}`,
    ]
      .filter((linea) => typeof linea === "string")
      .join("\n"),
    trato,
  );
}
