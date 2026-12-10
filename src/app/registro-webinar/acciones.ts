"use server";

import { redirect } from "next/navigation";
import { sumarAlGrupo } from "@/lib/mailerlite";

export type EstadoRegistro = {
  error: string;
  valores?: { nombre: string; email: string; prefijo: string; whatsapp: string };
};

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// El prefijo del WhatsApp también dice el país (campo «country» de MailerLite).
const PAIS_POR_PREFIJO: Record<string, string> = {
  "+54": "Argentina",
  "+56": "Chile",
  "+57": "Colombia",
  "+52": "México",
  "+34": "España",
};

export async function registrarAlWebinar(
  _anterior: EstadoRegistro,
  datos: FormData,
): Promise<EstadoRegistro> {
  const valores = {
    nombre: String(datos.get("nombre") ?? "").trim().slice(0, 100),
    email: String(datos.get("email") ?? "").trim().toLowerCase().slice(0, 200),
    prefijo: String(datos.get("prefijo") ?? ""),
    whatsapp: String(datos.get("whatsapp") ?? "").trim().slice(0, 40),
  };
  const soloNumeros = valores.whatsapp.replace(/\D/g, "");

  if (valores.nombre.length < 2) return { error: "Escribí tu nombre.", valores };
  if (!EMAIL_VALIDO.test(valores.email)) return { error: "Revisá tu email.", valores };
  if (soloNumeros.length < 6) return { error: "Revisá tu número de WhatsApp.", valores };

  const prefijo = PAIS_POR_PREFIJO[valores.prefijo] ? valores.prefijo : "";
  const contacto = {
    nombre: valores.nombre,
    email: valores.email,
    // Con «Otro» la persona escribe el número con su código de país.
    telefono: prefijo ? `${prefijo}${soloNumeros}` : `+${soloNumeros}`,
    pais: PAIS_POR_PREFIJO[prefijo],
  };

  const resultado = await sumarAlGrupo(contacto, process.env.MAILERLITE_GROUP_ID_WEBINAR);

  // Si MailerLite falla, la persona igual sigue a la página de gracias (ahí está
  // el grupo de WhatsApp) y el registro queda en los logs de Vercel con esta
  // marca, para cargarlo a mano después.
  if (!resultado.ok) {
    console.error(`REGISTRO_SIN_MAILERLITE ${resultado.motivo} ${resultado.detalle ?? ""}`);
    console.error(`REGISTRO_FALLBACK ${JSON.stringify(contacto)}`);
  }

  redirect("/registro-webinar/gracias");
}
