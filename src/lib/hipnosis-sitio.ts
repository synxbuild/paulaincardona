/** Where her link points: the public site, never the panel's subdomain. Elsewhere, the host of the request. */
export function sitioPublico(host: string | null): string {
  return process.env.VERCEL_ENV === "production" ? "https://masterclass.paulaincardona.com" : `http://${host}`;
}
