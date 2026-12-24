// The waterfall rule for the USD 500+ calendars, as pure logic (no network): see lib/calendly.ts for the data.

/** Free times in the next days of one calendar. Null: unknown (no token, or Calendly did not answer). */
export type Libres = number | null;

/**
 * The calendar that gets the next person: the first that is not known to be full. Unknown counts as free, so a
 * Calendly outage or a missing token never blocks a lead. If every one is full, the last in the queue.
 * -1 when the queue is empty.
 */
export function elegirCalendario(libres: Libres[]): number {
  if (libres.length === 0) return -1;
  const primero = libres.findIndex((n) => n === null || n > 0);
  return primero === -1 ? libres.length - 1 : primero;
}
