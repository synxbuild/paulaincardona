// El acceso del ticket de USD 247 dura 3 meses corridos y nadie lo corta solo: el equipo lo hace a mano en Tiendup.
// Acá se calcula cuándo termina el de cada persona. Todo en días de Argentina, «2026-12-19».

export type PagoParaVencer = { pago: string; fecha: string; email: string; nivel: string; aplicacion: string | null; cortada?: string | null };

export type Vencimiento = {
  /** Una persona: su lead, o su mail si no tiene. */
  clave: string;
  email: string;
  lead: string | null;
  /** El día en que termina, «2027-02-28». */
  fin: string;
  /** Sus pagos del 247: son los que se marcan al cortarlo. */
  pagos: string[];
  cortada: boolean;
};

const ZONA = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });
const ESCRITO = new Intl.DateTimeFormat("es-AR", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });
export const diaDe = (fecha: string) => ZONA.format(new Date(fecha));
const partes = (dia: string) => dia.split("-").map(Number) as [number, number, number];

/** Tres meses corridos desde ese día. Si el mes de llegada es más corto, el último día de ese mes: 30 de noviembre → 28 de febrero. */
export function sumarTresMeses(dia: string): string {
  const [anio, mes, d] = partes(dia);
  const destino = new Date(Date.UTC(anio, mes - 1 + 3, 1));
  const ultimo = new Date(Date.UTC(destino.getUTCFullYear(), destino.getUTCMonth() + 1, 0)).getUTCDate();
  return `${destino.getUTCFullYear()}-${String(destino.getUTCMonth() + 1).padStart(2, "0")}-${String(Math.min(d, ultimo)).padStart(2, "0")}`;
}

export function sumarDias(dia: string, dias: number): string {
  const [anio, mes, d] = partes(dia);
  return new Date(Date.UTC(anio, mes - 1, d + dias)).toISOString().slice(0, 10);
}

export const escribirDia = (dia: string) => ESCRITO.format(new Date(`${dia}T00:00:00Z`));

/**
 * Quién tiene un acceso de 3 meses que cortar, de lo más cerca a lo más lejos. Se cuenta desde su PRIMER pago del 247
 * (el plan en tres cuotas deja una fila por cuota). Quien también compró el 777 o el 1997, con el mismo mail o el mismo
 * lead, no está: ese acceso no termina. «pagos»: solo los vigentes, sin los anulados.
 */
export function vencimientos(pagos: PagoParaVencer[]): Vencimiento[] {
  const mayores = pagos.filter((p) => p.nivel === "777" || p.nivel === "1997");
  const conMayorMail = new Set(mayores.map((p) => p.email.toLowerCase()));
  const conMayorLead = new Set(mayores.flatMap((p) => (p.aplicacion ? [p.aplicacion] : [])));
  const porPersona = new Map<string, PagoParaVencer[]>();
  for (const p of pagos) {
    if (p.nivel !== "247" || conMayorMail.has(p.email.toLowerCase()) || (p.aplicacion && conMayorLead.has(p.aplicacion))) continue;
    const clave = p.aplicacion ?? p.email.toLowerCase();
    porPersona.set(clave, [...(porPersona.get(clave) ?? []), p]);
  }
  return [...porPersona].map(([clave, suyos]) => {
    const primero = suyos.reduce((a, b) => (b.fecha < a.fecha ? b : a));
    return {
      clave,
      email: primero.email,
      lead: primero.aplicacion,
      fin: sumarTresMeses(diaDe(primero.fecha)),
      pagos: suyos.map((p) => p.pago),
      cortada: suyos.some((p) => p.cortada),
    };
  }).sort((a, b) => a.fin.localeCompare(b.fin));
}

/** Hay que cortarlo ya: termina en una semana o ya terminó. */
export const porCortar = (v: Vencimiento, hoy: string) => !v.cortada && v.fin <= sumarDias(hoy, 7);

/** Un acceso que termina, listo para mostrar en /equipo/ingresos. */
export type FilaVencimiento = {
  clave: string;
  email: string;
  nombre: string;
  lead: string | null;
  /** «28 de febrero de 2027». */
  fin: string;
  vencido: boolean;
  /** Termina en una semana o ya terminó: hay que cortarlo. */
  urgente: boolean;
  pagos: string[];
  cortada: boolean;
};

export function armarVencimientos(pagos: (PagoParaVencer & { nombre?: string | null })[], nombresDeLeads: Map<string, string>, hoy: string): FilaVencimiento[] {
  return vencimientos(pagos).map((v) => ({
    clave: v.clave,
    email: v.email,
    nombre: (v.lead && nombresDeLeads.get(v.lead)) || pagos.find((p) => p.email === v.email && p.nombre)?.nombre || "",
    lead: v.lead,
    fin: escribirDia(v.fin),
    vencido: v.fin < hoy,
    urgente: porCortar(v, hoy),
    pagos: v.pagos,
    cortada: v.cortada,
  }));
}
