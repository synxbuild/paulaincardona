import "server-only";

/**
 * Access to the course in Tiendup for the payments loaded by hand in /equipo/ingresos. Whop sales get it from
 * their own sync; this is for Mercado Pago, transfers and cash. Nothing here throws, and neither the key nor
 * the person's data go to the logs.
 *
 * Env var (Vercel, optional): TIENDUP_API_KEY. Without it nobody is enrolled and the closer is told to do it by hand.
 */

const BASE = "https://paulaincardona1.public-api.tiendup.com";
const ESPERA_MS = 8000;
/** What a ticket or a reservation unlocks: Magnética 1.0. «MAG Club» goes here when it exists. */
export const CURSOS = [555462];

export const tiendupConfigurado = () => Boolean(process.env.TIENDUP_API_KEY);

/** «Ana María López» → name «Ana María», last name «López». Tiendup creates nobody without a name. */
export function partirNombre(completo: string): { name?: string; last_name?: string } {
  const partes = completo.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return {};
  if (partes.length === 1) return { name: partes[0] };
  return { name: partes.slice(0, -1).join(" "), last_name: partes[partes.length - 1] };
}

async function inscribirEn(curso: number, clave: string, email: string, nombre: string): Promise<boolean> {
  try {
    const respuesta = await fetch(`${BASE}/learning/courses/${curso}/enroll`, {
      method: "POST",
      headers: { "X-API-Key": clave, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ customer: { email, ...partirNombre(nombre) }, enrollment_type: "paid" }),
      signal: AbortSignal.timeout(ESPERA_MS),
      cache: "no-store",
    });
    const texto = await respuesta.text();
    let cuerpo: { status?: string } | null = null;
    try {
      cuerpo = JSON.parse(texto);
    } catch {}
    // A 200 can still say «ERROR», or not be from the API at all.
    if (respuesta.ok && cuerpo && cuerpo.status !== "ERROR") return true;
    // Already enrolled counts as done: a retry must not fail for that.
    if (respuesta.status === 400 && /inscript|enrolled|already/i.test(texto)) return true;
    console.error(`TIENDUP_FALLO curso ${curso} ${respuesta.status}`);
    return false;
  } catch (error) {
    console.error(`TIENDUP_ERROR curso ${curso} ${error instanceof Error ? error.name : "desconocido"}`);
    return false;
  }
}

/** Enrols her in every course. «sin-configurar»: there is no key, so it has to be done by hand. */
export async function darAcceso(email: string, nombre: string): Promise<"ok" | "sin-configurar" | "error"> {
  const clave = process.env.TIENDUP_API_KEY;
  if (!clave) return "sin-configurar";
  const resultados = await Promise.all(CURSOS.map((curso) => inscribirEn(curso, clave, email, nombre)));
  return resultados.every(Boolean) ? "ok" : "error";
}
