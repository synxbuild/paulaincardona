import { enlaceDe } from "@/lib/enlace";
import { medir } from "@/lib/medir";

const CLAVE = "aplicar-recorrido";

type Recorrido = { sesion: string; paso: number };
let actual: Recorrido | null = null;

function leer(): Recorrido {
  if (actual) return actual;
  try {
    const guardado = JSON.parse(sessionStorage.getItem(CLAVE) ?? "null") as Recorrido | null;
    if (typeof guardado?.sesion === "string" && typeof guardado.paso === "number") return (actual = guardado);
  } catch {
    /* blocked storage: a reload counts as a new visit */
  }
  // Old phones do not have randomUUID: their visit is not counted, and the form works the same.
  return (actual = { sesion: crypto.randomUUID?.() ?? "", paso: -1 });
}

/** Anonymous id of this visit: the server uses it to count that the form was sent. */
export function sesionDelRecorrido(): string {
  return leer().sesion;
}

/** Counts how far this visit gets in the form (see pasoDe in preguntas.ts). Going back does not count. */
export function medirPaso(paso: number): void {
  try {
    const recorrido = leer();
    if (paso <= recorrido.paso) return;
    recorrido.paso = paso;
    medir({ sesion: recorrido.sesion, paso, link: enlaceDe(window.location.href) });
    sessionStorage.setItem(CLAVE, JSON.stringify(recorrido));
  } catch {
    /* the form works the same without it */
  }
}
