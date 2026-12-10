// Alta de contactos en MailerLite (mismo esquema que las landings de Aida).
//
// La persona entra a un grupo y, al entrar, una automatización de MailerLite
// le manda el email de bienvenida. Este archivo solo corre en el servidor:
// la clave de MailerLite nunca llega al navegador.
//
// Variables de entorno (en .env.local y en Vercel, nunca en el código):
//   MAILERLITE_API_KEY            clave de la API de la cuenta de Paula
//   MAILERLITE_GROUP_ID_WEBINAR   ID del grupo del webinar

export type Contacto = {
  nombre: string;
  email: string;
  telefono: string;
  pais?: string;
};

export type ResultadoMailerLite =
  | { ok: true }
  | { ok: false; motivo: "sin-configurar" | "error"; detalle?: string };

/** Agrega o actualiza el contacto y lo suma al grupo. Nunca lanza. */
export async function sumarAlGrupo(contacto: Contacto, grupoId: string | undefined): Promise<ResultadoMailerLite> {
  const clave = process.env.MAILERLITE_API_KEY;
  if (!clave || !grupoId) return { ok: false, motivo: "sin-configurar" };

  try {
    const respuesta = await fetch("https://connect.mailerlite.com/api/subscribers", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${clave}`,
      },
      body: JSON.stringify({
        email: contacto.email,
        // name, phone y country son campos que ya trae toda cuenta de MailerLite.
        fields: {
          name: contacto.nombre,
          phone: contacto.telefono,
          ...(contacto.pais ? { country: contacto.pais } : {}),
        },
        groups: [grupoId],
      }),
      signal: AbortSignal.timeout(8000),
    });

    // 201 = contacto nuevo, 200 = ya existía y se actualizó.
    if (respuesta.ok) return { ok: true };
    return { ok: false, motivo: "error", detalle: `${respuesta.status} ${await respuesta.text()}` };
  } catch (error) {
    return { ok: false, motivo: "error", detalle: String(error) };
  }
}
