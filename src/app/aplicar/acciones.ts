"use server";

import { after } from "next/server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { enlaceDe } from "@/lib/enlace";
import { datosDeAtribucion } from "@/lib/ingesta";
import { enviarRegistroAMeta } from "@/lib/meta-capi";
import { resumirError, sumarAlGrupo } from "@/lib/mailerlite";
import { crearToken } from "@/lib/roadmap-token";
import { atribucionDe, registrarLead } from "@/lib/sierra";
import type { Trato } from "@/lib/trato";
import { buscarPais } from "@/components/registro-webinar/paises";
import { PASO_ENVIADA, PREGUNTAS_PROGRAMA, PREGUNTAS_ROADMAP, PREGUNTAS_ROADMAP_IG, calificar, temperaturaRelativa, normalizar, respuestasEnTexto, respuestasLegibles } from "@/components/aplicar/preguntas";
import { guardarRespuestas, nuevaClave } from "@/lib/aplicaciones";
import { origenDe } from "@/lib/origen";
import { anotarEnvio, guardarFicha, guardarPaso, type Ficha } from "@/lib/panel";
import { calendarioDeLaCola } from "@/lib/calendly";
import { closerDelWhatsapp } from "@/lib/reparto";
import { DESTINO, linkDestino } from "@/components/aplicar/contenido";
import { CALENDLY, CALENDLY_MENOS_500 } from "@/components/agenda/contenido";
import { fuenteDe } from "@/lib/fuente";
import { COOKIE_APLICACION, type DatosCookieAplicacion } from "@/components/aplicar/cookie";

export type EstadoAplicacion = {
  error: string;
  /** Changes on every rejected submit, so the form can refill the fields React resets. */
  intento?: number;
  valores?: { nombre: string; email: string; pais: string; whatsapp: string };
};

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SITIO = "https://masterclass.paulaincardona.com";

/**
 * Sales form (/aplicar): the person applies to the program. It is scored here (never trusting the browser)
 * and she goes straight to her next step: the calendar, or /aplicar/enviada, which opens WhatsApp.
 */
export async function aplicarAlPrograma(_anterior: EstadoAplicacion, datos: FormData): Promise<EstadoAplicacion> {
  return recibir("programa", datos);
}

/** Gift form (/aplicar-roadmap): the person only gets her roadmap by mail. Nobody is filtered nor sent anywhere else. */
export async function pedirRoadmap(_anterior: EstadoAplicacion, datos: FormData): Promise<EstadoAplicacion> {
  return recibir("roadmap", datos);
}

/**
 * Instagram's gift (/aplicar-roadmap/ig): the same roadmap by mail, plus the investment question, and she books her call
 * right away: under USD 500 with CALENDLY_MENOS_500 (Fran), 500 or more with Aldana (Instagram's rule, never the queue).
 */
export async function pedirRoadmapInstagram(_anterior: EstadoAplicacion, datos: FormData): Promise<EstadoAplicacion> {
  return recibir("roadmap-ig", datos);
}

/**
 * What both forms share: validates and saves the lead for the team panel (/equipo). The answers of the gift
 * are also saved apart, so the roadmap can quote them.
 *
 * Env vars (Vercel, all optional: without them that step is skipped and logged):
 *   SUPABASE_URL, SUPABASE_SECRET_KEY   the team panel (see lib/panel.ts)
 *   MAILERLITE_GROUP_ID_APLICACION   MailerLite group of the gift: its automation emails the roadmap
 *   MAILERLITE_GROUP_ID_PROGRAMA     MailerLite group for who applies to the program
 *   ROADMAP_SECRET                   encrypts the personal roadmap link (see lib/roadmap-token.ts)
 *   BLOB_STORE_ID                    set by the connected Blob store, where the answers are saved
 */
async function recibir(formulario: "programa" | "roadmap" | "roadmap-ig", datos: FormData): Promise<EstadoAplicacion> {
  const esInstagram = formulario === "roadmap-ig";
  // Only the community's gift ends at the mail: Instagram's also books a call, like the sales form.
  const esRoadmap = formulario === "roadmap";
  // Both gifts get the roadmap: its link, the answers kept for it and the MailerLite group that mails it.
  const regalo = esRoadmap || esInstagram;
  const preguntas = esInstagram ? PREGUNTAS_ROADMAP_IG : esRoadmap ? PREGUNTAS_ROADMAP : PREGUNTAS_PROGRAMA;
  const valores = {
    nombre: String(datos.get("nombre") ?? "").trim().slice(0, 100),
    email: String(datos.get("email") ?? "").trim().toLowerCase().slice(0, 200),
    pais: String(datos.get("pais") ?? "").slice(0, 10),
    whatsapp: String(datos.get("whatsapp") ?? "").trim().slice(0, 40),
  };
  const soloNumeros = valores.whatsapp.replace(/\D/g, "");

  if (valores.nombre.length < 2) return { error: "Escribí tu nombre.", valores, intento: Date.now() };
  if (!EMAIL_VALIDO.test(valores.email)) return { error: "Revisá tu email.", valores, intento: Date.now() };
  if (soloNumeros.length < 6) return { error: "Revisá tu número de WhatsApp.", valores, intento: Date.now() };

  const respuestas: Record<string, string> = {};
  for (const pregunta of preguntas) {
    const valor = normalizar(pregunta, String(datos.get(`r_${pregunta.id}`) ?? "").slice(0, 2000));
    if (valor === null) {
      return { error: "Falta responder alguna pregunta. Volvé atrás y completala.", valores, intento: Date.now() };
    }
    respuestas[pregunta.id] = valor;
  }
  const calificacion = calificar(respuestas, preguntas);
  if (!calificacion) {
    return { error: "Falta responder alguna pregunta. Volvé atrás y completala.", valores, intento: Date.now() };
  }
  // From CALENDLY_MENOS_500.desde, who would go on by WhatsApp books a call in that calendar instead: she goes to
  // /agenda, and the panel shows a call with its closer.
  // Instagram's gift scores fewer questions than the sales form: its temperature is measured against its own maximum.
  if (esInstagram) calificacion.temperatura = temperaturaRelativa(calificacion.puntos, calificacion.maximo);
  // Instagram's gift never goes on by WhatsApp: under USD 500 it is always Fran's calendar.
  const menos500 = !esRoadmap && calificacion.camino === "whatsapp" && (esInstagram || Date.now() >= Date.parse(CALENDLY_MENOS_500.desde));
  if (menos500) calificacion.camino = "llamada";

  const pais = buscarPais(valores.pais);
  const contacto = {
    nombre: valores.nombre,
    email: valores.email,
    telefono: pais ? `${pais.prefijo}${soloNumeros}` : `+${soloNumeros}`,
    pais: pais?.nombre,
  };

  const eventId = crypto.randomUUID();
  // Short code of this application: picks the closer, travels with the Calendly booking and shows in the panel.
  const codigo = eventId.replace(/-/g, "").slice(0, 6).toUpperCase();
  const occurredAt = new Date();
  const landingUrl = String(datos.get("landing_url") ?? "").slice(0, 2000) || undefined;
  const enlace = enlaceDe(landingUrl ?? "");
  const atribucion = await datosDeAtribucion();
  const atribucionSierra = atribucionDe(datos);

  const cabeceras = await headers();
  const clave = nuevaClave();
  const trato: Trato = datos.get("trato") === "m" ? "m" : "f";
  const token = regalo ? crearToken({ nombre: contacto.nombre, perfil: calificacion.perfil, camino: calificacion.camino, codigo, clave, trato }) : null;
  const sitio = process.env.VERCEL_ENV === "production" ? SITIO : `http://${cabeceras.get("host")}`;
  const destino = DESTINO[calificacion.camino];
  const origen = { ...origenDe(atribucion, atribucionSierra, cabeceras, String(datos.get("referente") ?? "").slice(0, 500)), link: enlace || undefined };
  // USD 500 or more, decided now so the panel and /agenda agree. Instagram always goes to the first calendar (Aldana),
  // even when it is full: the team opens more times. The queue that moves on when one fills is for everyone else.
  const cola =
    esRoadmap || menos500 || destino !== "agenda"
      ? null
      : esInstagram || fuenteDe(origen) === "instagram"
        ? (CALENDLY[0] ?? null)
        : await calendarioDeLaCola();

  const ficha: Ficha = {
    id: eventId,
    codigo,
    fecha: occurredAt.toISOString(),
    ...contacto,
    ...calificacion,
    // How the person asked to be addressed, so the team writes and speaks the same way.
    trato: trato === "m" ? "masculino" : "femenino",
    // Empty for the community's gift, which does not ask: the panel tells a sale lead from it by this (see lead.ts).
    inversion: respuestasEnTexto(respuestas, preguntas).inversion ?? "",
    // Ya invirtió en cursos, terapia o mentorías: le resulta más fácil volver a invertir.
    compradora: /cursos|terapia/.test(respuestas.intentos),
    respuestas: respuestasLegibles(respuestas, preguntas),
    // The team pastes this link in the WhatsApp chat or opens it before the call.
    roadmap_url: token ? `${sitio}/r/${token}` : undefined,
    // The same closer whose WhatsApp or calendar she is about to see.
    asignada: esRoadmap ? null : menos500 ? CALENDLY_MENOS_500.closer : destino === "agenda" ? (cola?.closer ?? null) : closerDelWhatsapp(codigo),
    origen,
  };
  const sesion = String(datos.get("sesion") ?? "");

  const cookie: DatosCookieAplicacion = {
    evento: eventId,
    destino: esRoadmap ? "roadmap" : destino,
    link: !esRoadmap && destino === "whatsapp" ? linkDestino(destino, contacto.nombre, codigo) : "",
    calendario: menos500 ? CALENDLY_MENOS_500.link : (cola?.link ?? ""),
    // /agenda tells her the roadmap is on its way by mail.
    ...(esInstagram ? { roadmap: true } : {}),
    nombre: contacto.nombre,
    email: contacto.email,
    codigo,
  };
  // base64url: only cookie-safe characters, whatever the link carries.
  const valorCookie = Buffer.from(JSON.stringify(cookie)).toString("base64url");
  (await cookies()).set(COOKIE_APLICACION, valorCookie, { maxAge: 600, path: "/", sameSite: "lax" });

  // Everything below runs after answering: a slow or failing service never blocks the applicant.
  after(async () => {
    const [guardada] = await Promise.all([guardarFicha(ficha), regalo && guardarRespuestas(codigo, clave, respuestas)]);
    // The panel is the only place that gets the contact with its score: if it fails, they stay in the
    // Vercel logs to load them by hand. Her answers are left out (they are personal): they stay in the
    // Blob store, under aplicaciones/{codigo}-….
    if (!guardada) console.error(`APLICACION_FALLBACK ${JSON.stringify({ ...ficha, respuestas: undefined })}`);
    // Instagram's gift goes to the gift group: its automation is the one that mails the roadmap.
    const grupo = regalo ? process.env.MAILERLITE_GROUP_ID_APLICACION : process.env.MAILERLITE_GROUP_ID_PROGRAMA;
    // Only the gifts depend on a mail: without a group of their own, applicants are just not added to one.
    if (!regalo && !grupo) return;
    const mailerlite = await sumarAlGrupo(contacto, grupo, {
      // The email builds its link with this field: https://…/r/{$roadmap}
      ...(token ? { roadmap: token } : {}),
      perfil: calificacion.perfil,
      camino: calificacion.camino,
      temperatura: calificacion.temperatura,
    });
    if (!mailerlite.ok) console.warn(`APLICACION_SIN_MAILERLITE ${codigo} ${mailerlite.motivo} ${resumirError(mailerlite.detalle)}`);
    // The panel (Roadmaps) shows whether the gift mail went out. Without a link the mail is useless, so that is what it says.
    if (regalo && guardada) {
      const motivo = !token ? "sin link" : mailerlite.ok ? "" : mailerlite.motivo === "sin-configurar" ? "sin configurar" : resumirError(mailerlite.detalle);
      await anotarEnvio(eventId, "mail", motivo ? { ok: false, motivo } : { ok: true });
    }
  });
  if (formulario === "programa" && UUID.test(sesion)) after(() => guardarPaso(sesion, PASO_ENVIADA, enlace));
  after(() =>
    registrarLead({ id: eventId, email: contacto.email, name: contacto.nombre, phone: contacto.telefono, ...atribucionSierra }),
  );

  after(() =>
    enviarRegistroAMeta({
      eventId,
      eventName: "Lead",
      occurredAt,
      email: contacto.email,
      landingUrl,
      ip: cabeceras.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined,
      userAgent: cabeceras.get("user-agent") ?? undefined,
      fbp: atribucion.fbp,
      fbc: atribucion.fbc,
    }),
  );

  redirect(esRoadmap ? "/aplicar-roadmap/enviada" : destino === "agenda" ? "/agenda" : "/aplicar/enviada");
}
