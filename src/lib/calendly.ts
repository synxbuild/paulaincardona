import "server-only";

import { cacheLife } from "next/cache";
import { CALENDLY, DIAS_A_MIRAR, type CalendarioCola } from "@/components/agenda/contenido";
import { elegirCalendario, type Libres } from "./cola";

/**
 * Looks at the Calendly of each closer in the USD 500+ queue to know if it still has free times, and picks the calendar
 * the next person gets. Read-only: the tokens only have the scopes users:read and event_types:read.
 *
 * Env vars (Vercel, one per closer in CALENDLY, optional): the name each entry gives in `token`, e.g. CALENDLY_TOKEN_ALDANA.
 * They are personal access tokens: they are only read here, on the server, and never logged nor sent to the browser.
 */

const API = "https://api.calendly.com";
const ESPERA_MS = 4000;

async function pedir<T>(ruta: string, token: string): Promise<T> {
  const respuesta = await fetch(ruta.startsWith("http") ? ruta : `${API}${ruta}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(ESPERA_MS),
  });
  // Only the status goes in the error: the body could echo the token or personal data.
  if (!respuesta.ok) throw new Error(`calendly ${respuesta.status}`);
  return (await respuesta.json()) as T;
}

const mismoLink = (a: string, b: string) => a.replace(/\/+$/, "").toLowerCase() === b.replace(/\/+$/, "").toLowerCase();

/** The event type behind a scheduling link. It almost never changes, so it is remembered for hours. */
async function eventoDe(link: string, nombreToken: string): Promise<string> {
  "use cache";
  cacheLife("hours");
  const token = process.env[nombreToken];
  if (!token) throw new Error("sin token");
  const { resource } = await pedir<{ resource: { uri: string } }>("/users/me", token);
  let siguiente: string | null = `/event_types?user=${encodeURIComponent(resource.uri)}&active=true&count=100`;
  // A few pages are plenty: a closer has a handful of event types.
  for (let i = 0; siguiente && i < 5; i++) {
    const pagina: { collection: { uri: string; scheduling_url: string }[]; pagination?: { next_page: string | null } } = await pedir(siguiente, token);
    const evento = pagina.collection.find((e) => mismoLink(e.scheduling_url, link));
    if (evento) return evento.uri;
    siguiente = pagina.pagination?.next_page ?? null;
  }
  throw new Error("evento no encontrado");
}

/**
 * How many free times the event has in the next DIAS_A_MIRAR days. Remembered a few minutes, so a visit does not hit
 * Calendly. It throws when it cannot know, and a thrown error is not remembered: the next visit tries again.
 */
async function horariosLibres(link: string, nombreToken: string): Promise<number> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  const token = process.env[nombreToken];
  if (!token) throw new Error("sin token");
  const evento = await eventoDe(link, nombreToken);
  // start_time cannot be in the past.
  const desde = new Date(Date.now() + 60_000);
  // A wider range makes Calendly answer 400, and an error counts as «free»: the calendar would never fill.
  const hasta = new Date(desde.getTime() + Math.min(DIAS_A_MIRAR, 7) * 24 * 3600_000);
  const { collection } = await pedir<{ collection: { status: string }[] }>(
    `/event_type_available_times?event_type=${encodeURIComponent(evento)}&start_time=${desde.toISOString()}&end_time=${hasta.toISOString()}`,
    token,
  );
  return collection.filter((h) => h.status === "available").length;
}

export type EstadoCalendario = CalendarioCola & {
  /** Free times in the next days; null when it could not be known. */
  libres: Libres;
  /** There is no token for this closer: it cannot be known, and it counts as free. */
  sinClave: boolean;
};

async function estadoDe(calendario: CalendarioCola): Promise<EstadoCalendario> {
  if (!process.env[calendario.token]) return { ...calendario, libres: null, sinClave: true };
  try {
    return { ...calendario, libres: await horariosLibres(calendario.link, calendario.token), sinClave: false };
  } catch (error) {
    console.error(`CALENDLY_ERROR ${calendario.closer} ${error instanceof Error ? error.message : "desconocido"}`);
    return { ...calendario, libres: null, sinClave: false };
  }
}

/** The whole queue with its state, and the position of the one that gets the next person (-1 if the queue is empty). */
export async function estadoDeLaCola(): Promise<{ estados: EstadoCalendario[]; activo: number }> {
  const estados = await Promise.all(CALENDLY.map(estadoDe));
  return { estados, activo: elegirCalendario(estados.map((e) => e.libres)) };
}

/** The calendar for a new application of USD 500 or more. Null if there is none (the page shows GoHighLevel). */
export async function calendarioDeLaCola(): Promise<CalendarioCola | null> {
  const { estados, activo } = await estadoDeLaCola();
  return estados[activo] ?? null;
}
