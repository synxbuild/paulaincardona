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
 * Vuelve a mandar el link del roadmap a quien ya hizo la aplicación: saca y vuelve a sumar el contacto
 * al grupo de reenvío, y eso dispara su automatización (con «Allow subscribers re-enter automation»).
 * MailerLite la dispara como mucho una vez cada 24 horas por persona. Nunca lanza.
 */
export async function reenviarRoadmap(email: string): Promise<void> {
  const clave = process.env.MAILERLITE_API_KEY;
  const grupoId = process.env.MAILERLITE_GROUP_ID_ROADMAP_REENVIO;
  if (!clave || !grupoId) {
    console.warn("ROADMAP_REENVIO_SIN_CONFIGURAR");
    return;
  }
  const pedir = (ruta: string, method = "GET") =>
    fetch(`https://connect.mailerlite.com/api/subscribers/${ruta}`, {
      method,
      headers: { Accept: "application/json", Authorization: `Bearer ${clave}` },
      signal: AbortSignal.timeout(8000),
    });

  try {
    const busqueda = await pedir(encodeURIComponent(email));
    if (busqueda.status === 404) return;
    if (!busqueda.ok) throw new Error(`búsqueda ${busqueda.status}`);
    const { data } = (await busqueda.json()) as { data: { id: string; fields?: Record<string, unknown> } };
    // Está en la lista (por ejemplo, por el webinar) pero no hizo la aplicación: no hay link que mandar.
    if (!data.fields?.roadmap) return;

    const ruta = `${data.id}/groups/${grupoId}`;
    // 404 acá solo quiere decir que todavía no estaba en el grupo.
    await pedir(ruta, "DELETE");
    const alta = await pedir(ruta, "POST");
    if (!alta.ok) throw new Error(`alta ${alta.status}`);
  } catch (error) {
    console.error(`ROADMAP_REENVIO_FALLO ${error instanceof Error ? error.message : String(error)}`);
  }
}
