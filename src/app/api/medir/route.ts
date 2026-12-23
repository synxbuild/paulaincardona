import { after } from "next/server";
import { cookies } from "next/headers";
import { LARGO_ENLACE } from "@/lib/enlace";
import { PASO_ENVIADA } from "@/components/aplicar/preguntas";
import { anotarDeLaWeb, anotarDelRoadmap, guardarPaso, hoy, type TipoWeb } from "@/lib/panel";
import { COOKIE_ROADMAP, COOKIE_ROADMAP_EQUIPO, leerToken } from "@/lib/roadmap-token";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const DETALLE = /^[\w-]{0,40}$/;
const ENLACE = /^[\p{L}\p{N}._/-]*$/u;
const LARGO_MAXIMO = 600;

const DEL_ROADMAP: readonly string[] = ["roadmap", "capitulo", "termino", "firma", "pdf", "aplicar"] satisfies TipoWeb[];
const TIPOS: readonly string[] = [...DEL_ROADMAP, ...(["whatsapp", "calendario", "agendo"] satisfies TipoWeb[])];

/**
 * What people do on the web, for the team panel (see lib/medir.ts). Public, so it only accepts known
 * steps of a lead it can identify: by the id of her application, which cannot be guessed, or by her
 * encrypted roadmap cookie. It always answers the same, right away: the saving comes after.
 */
export async function POST(request: Request): Promise<Response> {
  const listo = new Response(null, { status: 204 });
  const cuerpo = await request.text();
  if (cuerpo.length > LARGO_MAXIMO) return listo;
  let datos: Record<string, unknown>;
  try {
    datos = JSON.parse(cuerpo) ?? {};
  } catch {
    return listo;
  }
  const texto = (clave: string) => (typeof datos[clave] === "string" ? datos[clave] : "");

  const { paso } = datos;
  if (typeof paso === "number") {
    // The last step is only counted by the form's own action, when the application is really sent.
    const valido = Number.isInteger(paso) && paso >= 0 && paso < PASO_ENVIADA && UUID.test(texto("sesion"));
    const link = ENLACE.test(texto("link")) ? texto("link").slice(0, LARGO_ENLACE) : "";
    if (valido) after(() => guardarPaso(texto("sesion"), paso, link));
    return listo;
  }

  const tipo = texto("tipo");
  if (!TIPOS.includes(tipo) || !DETALLE.test(texto("detalle"))) return listo;
  // One line per day for the visits and the «Quiero aplicar» taps; the rest keep what the page sent.
  const detalle = tipo === "roadmap" || tipo === "aplicar" ? hoy() : texto("detalle");
  const delRoadmap = DEL_ROADMAP.includes(tipo);

  if (!delRoadmap && UUID.test(texto("lead"))) {
    after(() => anotarDeLaWeb(texto("lead"), tipo as TipoWeb, detalle));
    return listo;
  }

  const jar = await cookies();
  // Someone from the team looking at her roadmap from the panel: it does not count as hers.
  if (jar.has(COOKIE_ROADMAP_EQUIPO)) return listo;
  const roadmap = leerToken(jar.get(COOKIE_ROADMAP)?.value);
  // The roadmap on screen can be another one (the samples, or a link opened later in another tab).
  if (!roadmap || ((delRoadmap || texto("codigo")) && roadmap.codigo !== texto("codigo"))) return listo;
  after(() => anotarDelRoadmap(roadmap, tipo as TipoWeb, detalle));
  return listo;
}
