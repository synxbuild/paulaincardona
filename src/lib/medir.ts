/**
 * Tells the team panel (/equipo) what the person does on the web, from her browser. It goes out even if
 * the page is closing (WhatsApp opens right after), and it never throws nor waits.
 */
export function medir(datos: {
  /** Id of her application. Without it, the server looks for the roadmap opened on this device. */
  lead?: string;
  tipo?: string;
  detalle?: string;
  /** Code of the roadmap on screen. */
  codigo?: string;
  /** For the form funnel: an anonymous visit and how far it got. */
  sesion?: string;
  paso?: number;
  link?: string;
}): void {
  try {
    const cuerpo = JSON.stringify(datos);
    if (!navigator.sendBeacon?.("/api/medir", cuerpo)) void fetch("/api/medir", { method: "POST", body: cuerpo, keepalive: true });
  } catch {
    /* the page works the same without it */
  }
}
