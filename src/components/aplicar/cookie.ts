/**
 * Short-lived cookie the server action leaves for the page the person lands on after applying
 * (/aplicar/enviada, /aplicar-roadmap/enviada or /agenda): the Meta event id (to deduplicate the pixel Lead against the server
 * one), where she goes next, and her details to fill in the calendar for her. Not httpOnly on purpose:
 * that page reads it in her own browser and deletes it (see useAplicacion.ts). It names a destination,
 * never the internal path.
 */
export const COOKIE_APLICACION = "aplicacion";

export type Destino = "whatsapp" | "agenda";

export type DatosCookieAplicacion = {
  evento: string;
  /** «roadmap»: she only asked for the gift, there is no next step. */
  destino: Destino | "roadmap";
  /** WhatsApp link, or "" while the team's numbers are missing. */
  link: string;
  /** The Calendly event she books in on /agenda, the one decided when she applied (CALENDLY_MENOS_500, or the first free of the CALENDLY queue); "" for WhatsApp. */
  calendario: string;
  nombre: string;
  email: string;
  codigo: string;
  /** Instagram's gift (/aplicar-roadmap/ig): she books her call and her roadmap is on its way by mail. */
  roadmap?: boolean;
};
