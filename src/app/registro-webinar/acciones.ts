"use server";

import { redirect } from "next/navigation";

export type EstadoRegistro = {
  error: string;
  valores?: { nombre: string; email: string; prefijo: string; whatsapp: string };
};

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function registrarAlWebinar(
  _anterior: EstadoRegistro,
  datos: FormData,
): Promise<EstadoRegistro> {
  const valores = {
    nombre: String(datos.get("nombre") ?? "").trim(),
    email: String(datos.get("email") ?? "").trim().toLowerCase(),
    prefijo: String(datos.get("prefijo") ?? ""),
    whatsapp: String(datos.get("whatsapp") ?? "").trim(),
  };
  const soloNumeros = valores.whatsapp.replace(/\D/g, "");

  if (valores.nombre.length < 2) return { error: "Escribí tu nombre.", valores };
  if (!EMAIL_VALIDO.test(valores.email)) return { error: "Revisá tu email.", valores };
  if (soloNumeros.length < 6) return { error: "Revisá tu número de WhatsApp.", valores };

  // PENDIENTE: mandar el registro a su destino (Supabase, MailerLite, GoHighLevel...).
  // Hasta que se conecte, el registro NO se guarda en ningún lado.
  // const registro = { ...valores, telefono: `${valores.prefijo}${soloNumeros}` };

  redirect("/registro-webinar/gracias");
}
