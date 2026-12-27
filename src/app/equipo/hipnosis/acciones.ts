"use server";

import { refresh } from "next/cache";
import { LARGO_GUION, RUTA_AUDIO, tieneHipnosis, type DetalleHipnosis, type FilaHipnosis } from "@/components/equipo/hipnosis";
import { actualizarFila, asegurarFila, buscarFila } from "@/lib/hipnosis";
import { buscarAlumna, claveAlumnaValida, claveDe, esMail, normalizarMail, resolverFila } from "@/lib/hipnosis-alumnas";
import { audioSubido, borrarAudio } from "@/lib/hipnosis-audio";
import { marcaDe } from "@/lib/hipnosis-sesion";
import { crearTokenHipnosis } from "@/lib/hipnosis-token";
import { quitarDelGrupo, resumirError, sumarAlGrupo } from "@/lib/mailerlite";
import { leerFichasDe } from "@/lib/panel";
import { haySesion } from "@/lib/panel-sesion";

export type Resultado = { ok: true } | { ok: false; error: string };

const mal = (error: string): Resultado => ({ ok: false, error });
const SIN_SESION = mal("Se cerró la sesión. Recargá la página y entrá de nuevo.");
const NO_SE_PUDO = mal("No se pudo guardar. Probá de nuevo.");
const SIN_TABLA = mal("Falta crear la tabla de hipnosis: correr supabase/hipnosis.sql.");
/** Without a pending health alert. */
const SIN_ALERTA = "&or=(revisar.is.false,revisada_en.not.is.null)";

/** Her row, made on the first thing the team does with her. */
async function filaDe(clave: unknown): Promise<{ ok: true; fila: FilaHipnosis } | { ok: false; error: string }> {
  if (!claveAlumnaValida(clave)) return { ok: false, error: "No encontramos a esta alumna." };
  const alumna = await buscarAlumna(clave);
  if (!alumna.ok) return { ok: false, error: alumna.motivo === "sin-tabla" ? "Falta crear la tabla de hipnosis: correr supabase/hipnosis.sql." : "No se pudo leer. Probá de nuevo." };
  if (!alumna.datos) return { ok: false, error: "No encontramos a esta alumna." };
  const { datos } = alumna;
  if (datos.fila) return { ok: true, fila: datos.fila };
  const nueva = await asegurarFila({ clave: datos.clave, lead_id: datos.lead?.id ?? null, email: datos.email, nombre: datos.lead?.nombre ?? datos.email, ticket: null });
  return nueva.ok ? { ok: true, fila: nueva.datos } : { ok: false, error: "No se pudo guardar. Probá de nuevo." };
}

/** The answers and the script of the open profile. */
export async function leerDetalle(clave: string): Promise<{ ok: true; detalle: DetalleHipnosis } | { ok: false; error: string }> {
  if (!(await haySesion())) return { ok: false, error: "Se cerró la sesión. Recargá la página y entrá de nuevo." };
  const suya = claveAlumnaValida(clave) ? await resolverFila(clave) : null;
  // Without the table nothing is saved yet: the list already says so.
  if (!suya || (!suya.ok && suya.motivo === "fallo")) return { ok: false, error: "No se pudo leer. Probá de nuevo." };
  const fila = suya.ok ? suya.datos.fila : null;
  return { ok: true, detalle: { respuestas: fila?.respuestas ?? null, guion: fila?.guion ?? null } };
}

/** Turns her link off, or on again. Rotating ROADMAP_SECRET would break everyone's. */
export async function bloquearLink(clave: string, bloqueada: boolean): Promise<Resultado> {
  if (!(await haySesion())) return SIN_SESION;
  if (typeof bloqueada !== "boolean") return NO_SE_PUDO;
  const suya = await filaDe(clave);
  if (!suya.ok) return mal(suya.error);
  if (!(await actualizarFila(suya.fila.clave, { bloqueada }))) return NO_SE_PUDO;
  refresh();
  return { ok: true };
}

/** A sale that is not in the panel (loaded in Tiendup by hand, say). */
export async function agregarAlumna(nombre: string, email: string, ticket: string): Promise<Resultado> {
  if (!(await haySesion())) return SIN_SESION;
  const suNombre = typeof nombre === "string" ? nombre.replace(/\s+/g, " ").trim().slice(0, 100) : "";
  const mail = typeof email === "string" ? normalizarMail(email) : "";
  if (suNombre.length < 2) return mal("Escribí su nombre.");
  if (!esMail(mail)) return mal("Revisá el mail.");
  if (!tieneHipnosis(ticket)) return mal("Elegí el plan.");

  const [antes, fichas] = await Promise.all([buscarFila("email", mail), leerFichasDe(`email=eq.${encodeURIComponent(mail)}`)]);
  if (!antes.ok) return antes.motivo === "sin-tabla" ? SIN_TABLA : NO_SE_PUDO;
  if (antes.datos) return mal("Ya está en la lista con ese mail.");
  if (!fichas) return NO_SE_PUDO;
  const lead = fichas.find((f) => f.inversion) ?? fichas[0];
  const creada = await asegurarFila({ clave: claveDe(mail, lead?.id), lead_id: lead?.id ?? null, email: mail, nombre: suNombre, ticket, agregada_a_mano: true });
  if (!creada.ok) return NO_SE_PUDO;
  refresh();
  return { ok: true };
}

/** «aprobar»: it is the final text. Saving without approving takes a previous approval away. */
export async function guardarGuion(clave: string, texto: string, aprobar: boolean): Promise<Resultado> {
  if (!(await haySesion())) return SIN_SESION;
  if (typeof texto !== "string" || typeof aprobar !== "boolean") return NO_SE_PUDO;
  const guion = texto.trim();
  if (guion.length > LARGO_GUION) return mal(`El guion no puede pasar los ${LARGO_GUION} caracteres.`);
  if (aprobar && !guion) return mal("Pegá el guion antes de aprobarlo.");
  const suya = await filaDe(clave);
  if (!suya.ok) return mal(suya.error);
  const ahora = new Date().toISOString();
  const bien = await actualizarFila(suya.fila.clave, { guion: guion || null, guion_en: guion ? ahora : null, aprobado_en: aprobar ? ahora : null });
  if (!bien) return NO_SE_PUDO;
  refresh();
  return { ok: true };
}

export async function marcarRevisada(clave: string): Promise<Resultado> {
  if (!(await haySesion())) return SIN_SESION;
  const suya = await filaDe(clave);
  if (!suya.ok) return mal(suya.error);
  if (!(await actualizarFila(suya.fila.clave, { revisada_en: new Date().toISOString() }, "&revisar=is.true"))) return NO_SE_PUDO;
  refresh();
  return { ok: true };
}

/** After the browser uploaded the MP3. A new audio has to be sent again, and starts with nothing heard. */
export async function guardarAudio(clave: string, ruta: string): Promise<Resultado> {
  if (!(await haySesion())) return SIN_SESION;
  if (typeof ruta !== "string" || !RUTA_AUDIO.test(ruta) || !claveAlumnaValida(clave) || ruta.split("/")[1] !== marcaDe(clave)) return NO_SE_PUDO;
  const suya = await filaDe(clave);
  if (!suya.ok) return mal(suya.error);
  if (!(await audioSubido(ruta))) return mal("El archivo no llegó bien. Subilo de nuevo (tiene que ser un MP3).");
  const bien = await actualizarFila(suya.fila.clave, {
    audio_ruta: ruta,
    audio_en: new Date().toISOString(),
    enviada_en: null,
    enviada_por: null,
    escuchada_en: null,
    descargada_en: null,
  });
  if (!bien) return NO_SE_PUDO;
  if (suya.fila.audio_ruta && suya.fila.audio_ruta !== ruta) await borrarAudio(suya.fila.audio_ruta);
  refresh();
  return { ok: true };
}

const NO_SE_PUEDE_ENVIAR = mal("No se puede: falta el audio o hay una alerta de salud sin revisar.");

/** By hand (WhatsApp): from here on she can hear it. «enviada» false undoes a mistake. */
export async function marcarEnviada(clave: string, enviada: boolean): Promise<Resultado> {
  if (!(await haySesion())) return SIN_SESION;
  if (typeof enviada !== "boolean") return NO_SE_PUDO;
  const suya = await filaDe(clave);
  if (!suya.ok) return mal(suya.error);
  const bien = await actualizarFila(
    suya.fila.clave,
    enviada ? { enviada_en: new Date().toISOString(), enviada_por: "manual" } : { enviada_en: null, enviada_por: null },
    enviada ? `&audio_ruta=not.is.null${SIN_ALERTA}` : "",
  );
  if (!bien) return enviada ? NO_SE_PUEDE_ENVIAR : NO_SE_PUDO;
  refresh();
  return { ok: true };
}

/**
 * Adds her to a MailerLite group with her link in the «hipnosis» field: the group's automation sends the mail.
 * «audio»: her hypnosis is ready, and it counts as sent. «formulario»: the link to answer the questions.
 */
export async function enviarPorMail(clave: string, que: "audio" | "formulario"): Promise<Resultado> {
  if (!(await haySesion())) return SIN_SESION;
  if (que !== "audio" && que !== "formulario") return NO_SE_PUDO;
  const grupo = que === "audio" ? process.env.MAILERLITE_GROUP_ID_HIPNOSIS : process.env.MAILERLITE_GROUP_ID_HIPNOSIS_FORMULARIO;
  if (!grupo || !process.env.MAILERLITE_API_KEY) return mal("El envío por mail no está configurado.");
  const suya = await filaDe(clave);
  if (!suya.ok) return mal(suya.error);
  const { fila } = suya;
  if (fila.bloqueada) return mal("Su link está bloqueado: desbloquealo antes de mandarlo.");
  const token = crearTokenHipnosis(fila.clave);
  if (!token) return mal("Falta ROADMAP_SECRET: no se puede armar el link.");

  // Marked first, so she can hear it the moment the mail arrives.
  if (que === "audio" && !(await actualizarFila(fila.clave, { enviada_en: new Date().toISOString(), enviada_por: "mail" }, `&audio_ruta=not.is.null${SIN_ALERTA}`))) {
    return NO_SE_PUEDE_ENVIAR;
  }
  await quitarDelGrupo(fila.email, grupo);
  const nombre = fila.respuestas?.nombre || (fila.nombre.includes("@") ? "" : fila.nombre);
  // Her name in MailerLite is left as it is: what she asked to be called goes in its own field.
  const resultado = await sumarAlGrupo({ nombre: "", email: fila.email, telefono: "" }, grupo, {
    hipnosis: token,
    ...(nombre ? { hipnosis_nombre: nombre } : {}),
  });
  if (!resultado.ok) {
    console.warn(`HIPNOSIS_MAIL_FALLO ${resumirError(resultado.detalle)}`);
    // Back as it was: it did not go out.
    if (que === "audio") await actualizarFila(fila.clave, { enviada_en: fila.enviada_en, enviada_por: fila.enviada_por });
    return mal("MailerLite no aceptó el envío. Probá de nuevo o mandá el link por WhatsApp.");
  }
  refresh();
  return { ok: true };
}
