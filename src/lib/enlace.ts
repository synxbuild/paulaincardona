/**
 * Which tagged link opened the form: «webinar/qr-1». The tag goes in the address (next.config.ts turns
 * /ir/webinar/qr-1 into /aplicar with its utm), so the browser and the server read the same one. Empty
 * when the link carries no tag.
 */
export function enlaceDe(direccion: string): string {
  const parametros = new URLSearchParams(direccion.split("#")[0].split("?")[1] ?? "");
  return ["utm_source", "utm_campaign", "utm_content"]
    .map((clave) => (parametros.get(clave) ?? "").toLowerCase().replace(/[^\p{L}\p{N}._-]+/gu, "-"))
    .filter(Boolean)
    .join("/")
    .slice(0, LARGO_ENLACE);
}

export const LARGO_ENLACE = 80;
