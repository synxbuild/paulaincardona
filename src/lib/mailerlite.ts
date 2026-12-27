// Alta de contactos en MailerLite (mismo esquema que las landings de Aida).
//
// La persona entra a un grupo y, al entrar, una automatización de MailerLite
// le manda el email de bienvenida. Este archivo solo corre en el servidor:
// la clave de MailerLite nunca llega al navegador.
//
// Variables de entorno (en .env.local y en Vercel, nunca en el código):
//   MAILERLITE_API_KEY            clave de la API de la cuenta de Paula
//   MAILERLITE_GROUP_ID_WEBINAR   ID del grupo del webinar
//   MAILERLITE_GROUP_ID_APLICACION       ID del grupo de quienes aplican (manda el roadmap)
//   MAILERLITE_GROUP_ID_ROADMAP_REENVIO  ID del grupo que reenvía el link del roadmap
//   MAILERLITE_GROUP_ID_COMPRA_247, _777 y _1997  IDs de los grupos de compra (src/app/api/whop)

export type Contacto = {
  nombre: string;
  email: string;
  telefono: string;
  pais?: string;
};

export type ResultadoMailerLite =
  | { ok: true }
  | { ok: false; motivo: "sin-configurar" | "error"; detalle?: string };

/**
 * Agrega o actualiza el contacto y lo suma al grupo. Nunca lanza.
 * Un nombre o un teléfono vacío no se manda, para no borrar el que ya tenía.
 * «campos»: campos propios de la cuenta, por su clave. MailerLite ignora los que no existen.
 */
export async function sumarAlGrupo(
  contacto: Contacto,
  grupoId: string | undefined,
  campos: Record<string, string> = {},
  esperaMs = 8000,
): Promise<ResultadoMailerLite> {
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
          ...(contacto.nombre ? { name: contacto.nombre } : {}),
          ...(contacto.telefono ? { phone: contacto.telefono } : {}),
          ...(contacto.pais ? { country: contacto.pais } : {}),
          ...campos,
        },
        groups: [grupoId],
      }),
      signal: AbortSignal.timeout(esperaMs),
    });

    // 201 = contacto nuevo, 200 = ya existía y se actualizó.
    if (respuesta.ok) return { ok: true };
    return { ok: false, motivo: "error", detalle: `${respuesta.status} ${await respuesta.text()}` };
  } catch (error) {
    return { ok: false, motivo: "error", detalle: String(error) };
  }
}

/**
 * Resume el «detalle» de un error de MailerLite (estado HTTP y su mensaje, o el error de red) en una línea corta para
 * anotarla en el panel y en los logs. Nunca lleva mails, teléfonos ni la clave: se tapan aunque MailerLite los repita.
 */
export function resumirError(detalle: string | undefined): string {
  if (!detalle) return "sin detalle";
  const [, estado = "", cuerpo = detalle] = detalle.match(/^(\d{3})\s*([\s\S]*)$/) ?? [];
  let texto = cuerpo;
  if (estado) {
    try {
      const { message, errors } = JSON.parse(cuerpo) as { message?: string; errors?: Record<string, unknown> };
      const campos = Object.entries(errors ?? {}).map(([campo, mensajes]) => `${campo}: ${Array.isArray(mensajes) ? mensajes[0] : mensajes}`);
      texto = [message, ...campos].filter(Boolean).join(" · ");
    } catch {
      // Not JSON: the text as it came.
    }
  }
  const limpio = texto
    .replace(/Bearer\s+\S+/gi, "")
    .replace(/[^\s@]+@[^\s@]+/g, "[mail]")
    .replace(/\+?\d[\d\s().-]{6,}\d/g, "[número]")
    .replace(/\s+/g, " ")
    .trim();
  return `${estado} ${limpio}`.trim().slice(0, 120) || "sin detalle";
}

/** El resultado de pedir el reenvío: el motivo es corto y sin datos personales, para anotarlo en el panel. */
export type ResultadoReenvio = { ok: true } | { ok: false; motivo: string };

/**
 * Vuelve a mandar el link del roadmap a quien ya hizo la aplicación: saca y vuelve a sumar el contacto
 * al grupo de reenvío, y eso dispara su automatización (con «Allow subscribers re-enter automation»).
 * MailerLite la dispara como mucho una vez cada 24 horas por persona. Nunca lanza.
 */
export async function reenviarRoadmap(email: string): Promise<ResultadoReenvio> {
  const clave = process.env.MAILERLITE_API_KEY;
  const grupoId = process.env.MAILERLITE_GROUP_ID_ROADMAP_REENVIO;
  if (!clave || !grupoId) {
    console.warn("ROADMAP_REENVIO_SIN_CONFIGURAR");
    return { ok: false, motivo: "sin configurar" };
  }
  const pedir = (ruta: string, method = "GET") =>
    fetch(`https://connect.mailerlite.com/api/subscribers/${ruta}`, {
      method,
      headers: { Accept: "application/json", Authorization: `Bearer ${clave}` },
      signal: AbortSignal.timeout(8000),
    });

  try {
    const busqueda = await pedir(encodeURIComponent(email));
    if (busqueda.status === 404) return { ok: false, motivo: "no está en MailerLite" };
    if (!busqueda.ok) throw new Error(`${busqueda.status} ${await busqueda.text()}`);
    const { data } = (await busqueda.json()) as { data: { id: string; fields?: Record<string, unknown> } };
    // Está en la lista (por ejemplo, por el webinar) pero no hizo la aplicación: no hay link que mandar.
    if (!data.fields?.roadmap) return { ok: false, motivo: "sin link en MailerLite" };

    const ruta = `${data.id}/groups/${grupoId}`;
    // 404 acá solo quiere decir que todavía no estaba en el grupo.
    await pedir(ruta, "DELETE");
    const alta = await pedir(ruta, "POST");
    if (!alta.ok) throw new Error(`${alta.status} ${await alta.text()}`);
    return { ok: true };
  } catch (error) {
    const motivo = resumirError(error instanceof Error ? error.message : String(error));
    console.error(`ROADMAP_REENVIO_FALLO ${motivo}`);
    return { ok: false, motivo };
  }
}

/**
 * Saca a la persona de un grupo, para que al volver a sumarla su automatización arranque de nuevo. Nunca lanza: si no
 * estaba, o MailerLite no contesta, el alta que sigue avisa lo que haya que avisar.
 */
export async function quitarDelGrupo(email: string, grupoId: string): Promise<void> {
  const clave = process.env.MAILERLITE_API_KEY;
  if (!clave) return;
  const pedir = (ruta: string, method = "GET") =>
    fetch(`https://connect.mailerlite.com/api/subscribers/${ruta}`, {
      method,
      headers: { Accept: "application/json", Authorization: `Bearer ${clave}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
  try {
    const busqueda = await pedir(encodeURIComponent(email));
    if (!busqueda.ok) return;
    const { data } = (await busqueda.json()) as { data: { id: string } };
    await pedir(`${data.id}/groups/${grupoId}`, "DELETE");
  } catch (error) {
    console.error(`MAILERLITE_QUITAR_FALLO ${resumirError(error instanceof Error ? error.message : String(error))}`);
  }
}

/** Lo que MailerLite sabe de un contacto (GET /subscribers/{email}). Cada dato queda en null si la respuesta no lo trae. */
export type Suscriptor = {
  /** active, unsubscribed, unconfirmed, bounced o junk. */
  estado: string | null;
  enviados: number | null;
  aperturas: number | null;
  clics: number | null;
  baja: string | null;
};

/** Null: el contacto no está en MailerLite. Lanza si MailerLite no contesta bien: quien llama lo muestra como error. */
export async function leerSuscriptor(email: string): Promise<Suscriptor | null> {
  const clave = process.env.MAILERLITE_API_KEY;
  if (!clave) throw new Error("sin configurar");
  const respuesta = await fetch(`https://connect.mailerlite.com/api/subscribers/${encodeURIComponent(email)}`, {
    headers: { Accept: "application/json", Authorization: `Bearer ${clave}` },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (respuesta.status === 404) return null;
  if (!respuesta.ok) throw new Error(`error ${respuesta.status}`);
  const { data } = (await respuesta.json()) as { data?: Record<string, unknown> };
  const texto = (v: unknown) => (typeof v === "string" && v ? v : null);
  const numero = (v: unknown) => (typeof v === "number" ? v : null);
  return { estado: texto(data?.status), enviados: numero(data?.sent), aperturas: numero(data?.opens_count), clics: numero(data?.clicks_count), baja: texto(data?.unsubscribed_at) };
}
