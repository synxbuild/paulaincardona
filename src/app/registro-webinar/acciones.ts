"use server";

import { after } from "next/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { datosDeAtribucion, enviarAIngesta } from "@/lib/ingesta";
import { atribucionDe, registrarLead } from "@/lib/sierra";
import { COOKIE_EVENTO_REGISTRO } from "@/components/registro-webinar/atribucion";
import { sumarAlGrupo } from "@/lib/mailerlite";
import { buscarPais } from "@/components/registro-webinar/paises";

export type EstadoRegistro = {
  error: string;
  valores?: { nombre: string; email: string; pais: string; whatsapp: string };
};

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;


export async function registrarAlWebinar(
  _anterior: EstadoRegistro,
  datos: FormData,
): Promise<EstadoRegistro> {
  const valores = {
    nombre: String(datos.get("nombre") ?? "").trim().slice(0, 100),
    email: String(datos.get("email") ?? "").trim().toLowerCase().slice(0, 200),
    pais: String(datos.get("pais") ?? "").slice(0, 10),
    whatsapp: String(datos.get("whatsapp") ?? "").trim().slice(0, 40),
  };
  const soloNumeros = valores.whatsapp.replace(/\D/g, "");

  if (valores.nombre.length < 2) return { error: "Escribí tu nombre.", valores };
  if (!EMAIL_VALIDO.test(valores.email)) return { error: "Revisá tu email.", valores };
  if (soloNumeros.length < 6) return { error: "Revisá tu número de WhatsApp.", valores };

  // El país elegido da el prefijo del WhatsApp y el campo «country» de MailerLite.
  const pais = buscarPais(valores.pais);
  const contacto = {
    nombre: valores.nombre,
    email: valores.email,
    // Con «Otro» la persona escribe el número con su código de país.
    telefono: pais ? `${pais.prefijo}${soloNumeros}` : `+${soloNumeros}`,
    pais: pais?.nombre,
  };

  const resultado = await sumarAlGrupo(contacto, process.env.MAILERLITE_GROUP_ID_WEBINAR);

  // Si MailerLite falla, la persona igual sigue a la página de gracias (ahí está
  // el grupo de WhatsApp) y el registro queda en los logs de Vercel con esta
  // marca, para cargarlo a mano después.
  if (!resultado.ok) {
    console.error(`REGISTRO_SIN_MAILERLITE ${resultado.motivo} ${resultado.detalle ?? ""}`);
    console.error(`REGISTRO_FALLBACK ${JSON.stringify(contacto)}`);
  }

  // Aviso al panel de synx build (registro en vivo del lanzamiento). Sale después de responder,
  // como el webhook de atribución: nunca lanza y corta a los 4 s, así que no demora el registro.
  const atribucionSierra = atribucionDe(datos);
  after(() =>
    registrarLead({
      email: contacto.email,
      name: contacto.nombre,
      phone: contacto.telefono,
      ...atribucionSierra,
    }),
  );

  // Un id por registro: va al webhook de atribución y al evento CompleteRegistration del píxel
  // (en la página de gracias), para que Meta los reconozca como el mismo registro.
  const eventId = crypto.randomUUID();
  const occurredAt = new Date();
  const atribucion = await datosDeAtribucion();
  const landingUrl = String(datos.get("landing_url") ?? "").slice(0, 2000) || undefined;
  (await cookies()).set(COOKIE_EVENTO_REGISTRO, eventId, { maxAge: 600, path: "/", sameSite: "lax" });

  // El webhook sale después de responder: si su URL tarda o falla, el registro no se entera.
  after(() => enviarAIngesta({ eventId, occurredAt, email: valores.email, landingUrl, atribucion }));

  redirect("/gracias");
}
