import "server-only";

import type { datosDeAtribucion } from "./ingesta";
import type { Origen } from "./panel";
import type { Atribucion } from "./sierra";

const SITIO = "paulaincardona.com";

/** Where the applicant came from, for the team panel: the links that brought her, her device and her city. */
export function origenDe(
  atribucion: Awaited<ReturnType<typeof datosDeAtribucion>>,
  { utm }: Atribucion,
  cabeceras: Headers,
  referente: string,
): Origen {
  const sitio = URL.parse(referente)?.hostname.replace(/^www\./, "");
  const navegador = cabeceras.get("user-agent") ?? "";
  const { utm_source: source, utm_medium: medium, utm_campaign: campaign, utm_content: content } = utm ?? {};
  return {
    primera: atribucion.utm_first,
    // The cookie may be blocked: then, what the form itself carried.
    ultima:
      atribucion.utm_last ??
      (source ? { source, ...(medium && { medium }), ...(campaign && { campaign }), ...(content && { content }) } : undefined),
    meta: Boolean(atribucion.fbclid || atribucion.fbc) || undefined,
    referente: sitio && !sitio.endsWith(SITIO) ? sitio.slice(0, 100) : undefined,
    dispositivo: navegador ? (/iPad|Tablet/i.test(navegador) ? "Tablet" : /Mobi|Android|iPhone/i.test(navegador) ? "Celular" : "Computadora") : undefined,
    ciudad: ciudadDe(cabeceras),
  };
}

/** Vercel guesses the city from the connection and sends it encoded («Villa%20Mar%C3%ADa»). */
function ciudadDe(cabeceras: Headers): string | undefined {
  try {
    return decodeURIComponent(cabeceras.get("x-vercel-ip-city") ?? "").slice(0, 100) || undefined;
  } catch {
    return undefined;
  }
}
