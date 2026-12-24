// Where a lead came from, in four words. One pure function used by the panel everywhere (list, ficha, metrics),
// so «Instagram» means the same thing on every screen. It lives apart from panel.ts (server-only) on purpose.

import type { Origen } from "./panel";

export type Fuente = "instagram" | "webinar" | "otro" | "organico";

export const FUENTES: Record<Fuente, string> = {
  instagram: "Instagram",
  webinar: "Webinar",
  otro: "Otro link",
  organico: "Orgánico",
};

/** The tag of one source: «instagram» (or «ig»), «webinar», or any other tag. */
function deTag(source: string | undefined): Fuente | null {
  const tag = source?.trim().toLowerCase();
  if (!tag) return null;
  if (tag === "instagram" || tag === "ig") return "instagram";
  if (tag === "webinar") return "webinar";
  return "otro";
}

/**
 * The tagged link she applied with goes first (it is the most specific), then the last link before applying, then
 * the first one. Without any tag, the site she came from: Instagram's app opens links through l.instagram.com.
 * Nothing at all means she typed the address or came from a bookmark: organic.
 */
export function fuenteDe(origen: Origen | null | undefined): Fuente {
  const deLink = origen?.link?.split("/")[0];
  for (const source of [deLink, origen?.ultima?.source, origen?.primera?.source]) {
    const fuente = deTag(source);
    if (fuente) return fuente;
  }
  const referente = origen?.referente?.toLowerCase();
  if (referente) return referente === "instagram.com" || referente.endsWith(".instagram.com") ? "instagram" : "otro";
  return "organico";
}

/** Which Instagram piece brought her («bio», «historias», «dm»…), or «sin pieza» when the link carried none. */
export function piezaDeInstagram(origen: Origen | null | undefined): string {
  const partes = origen?.link?.split("/") ?? [];
  // Lowercase, like the utm below: «Bio» and «bio» are the same piece.
  if (deTag(partes[0]) === "instagram" && partes.length > 1) return partes[partes.length - 1].toLowerCase();
  for (const utm of [origen?.ultima, origen?.primera]) {
    if (deTag(utm?.source) === "instagram" && utm?.content) return utm.content.toLowerCase();
  }
  return "sin pieza";
}
