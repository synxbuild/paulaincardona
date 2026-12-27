import { issueSignedToken } from "@vercel/blob";
import { handleUploadPresigned, type HandleUploadPresignedBody } from "@vercel/blob/client";
import { PESO_MAXIMO_AUDIO, RUTA_AUDIO } from "@/components/equipo/hipnosis";
import { claveAlumnaValida } from "@/lib/hipnosis-alumnas";
import { marcaDe } from "@/lib/hipnosis-sesion";
import { haySesion } from "@/lib/panel-sesion";

const TIPOS = ["audio/mpeg"];
const VIGENCIA_MS = 30 * 60 * 1000;

/**
 * Lets the panel upload an MP3 straight from the browser to the private Blob: a Vercel function does not take
 * bodies over 4.5 MB. It only signs a short permission for one file of one student. The presigned flow works with
 * the connected store (OIDC), without a read-write token. The panel then confirms with guardarAudio().
 */
export async function POST(peticion: Request): Promise<Response> {
  if (!(await haySesion())) return Response.json({ error: "Sin sesión" }, { status: 401 });
  const cuerpo = (await peticion.json().catch(() => null)) as HandleUploadPresignedBody | null;
  // Only the request for a permission: no completion callback is used, so none is accepted.
  if (cuerpo?.type !== "blob.generate-presigned-url") return Response.json({ error: "Pedido inválido" }, { status: 400 });
  try {
    const respuesta = await handleUploadPresigned({
      body: cuerpo,
      request: peticion,
      // Required by the SDK to verify callbacks, which never happen here.
      webhookPublicKey: "sin-callback",
      getSignedToken: async (ruta, clave) => {
        if (!RUTA_AUDIO.test(ruta) || !claveAlumnaValida(clave) || ruta.split("/")[1] !== marcaDe(clave)) throw new Error("ruta inválida");
        const limites = { allowedContentTypes: TIPOS, maximumSizeInBytes: PESO_MAXIMO_AUDIO };
        const token = await issueSignedToken({ pathname: ruta, operations: ["put"], validUntil: Date.now() + VIGENCIA_MS, ...limites });
        return { token, urlOptions: { ...limites, addRandomSuffix: false, allowOverwrite: false } };
      },
    });
    return Response.json(respuesta);
  } catch (error) {
    console.error(`HIPNOSIS_SUBIDA_ERROR ${error instanceof Error ? error.name : "desconocido"}`);
    return Response.json({ error: "No se pudo preparar la subida" }, { status: 400 });
  }
}
