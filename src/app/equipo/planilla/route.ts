import { CAMINOS, CLOSERS, ESTADOS, MOTIVOS, TEMPERATURAS, TICKETS } from "@/components/equipo/contenido";
import { cobradoDe, faltaDe, precioDe } from "@/components/equipo/dinero";
import { armarLead, type Lead } from "@/components/equipo/lead";
import { hoy, leerCompras, leerFichas } from "@/lib/panel";
import { haySesion } from "@/lib/panel-sesion";

/** The money columns only say something for who bought, reserved or paid. */
const conPlata = (l: Lead) => l.estado === "compro" || l.estado === "pago" || l.pagado !== null;

const COLUMNAS: [string, (lead: Lead) => string | number | null][] = [
  ["Fecha", (l) => l.cuando],
  ["Nombre", (l) => l.nombre],
  ["Mail", (l) => l.email],
  ["WhatsApp", (l) => l.telefono],
  ["País", (l) => l.pais],
  ["Ciudad", (l) => l.ciudad],
  ["Código", (l) => l.codigo],
  ["Closer", (l) => (l.asignada ? CLOSERS[l.asignada] : "")],
  ["Estado", (l) => ESTADOS[l.estado]],
  ["Motivo", (l) => (l.motivo ? MOTIVOS[l.motivo] : "")],
  ["Ticket", (l) => (l.ticket ? TICKETS[l.ticket].nombre : "")],
  ["Vendido USD", (l) => (l.estado === "compro" ? l.venta : null)],
  ["Reservó en pesos", (l) => l.reservas.reduce((suma, r) => suma + r.pesos, 0) || null],
  ["Ticket reservado", (l) => l.reservas.flatMap((r) => (r.ticket ? TICKETS[r.ticket].nombre : [])).join(", ")],
  ["Próximo contacto", (l) => l.proximo?.cuando ?? ""],
  ["Camino", (l) => CAMINOS[l.camino] ?? l.camino],
  ["Interés", (l) => TEMPERATURAS[l.temperatura] ?? l.temperatura],
  ["Puntos", (l) => l.puntos],
  ["Invertiría", (l) => l.inversion],
  ["Área", (l) => l.r.area],
  ["Nivel", (l) => l.r.nivel],
  ["Qué quiere (roadmap)", (l) => l.r.deseo],
  ["Qué quiere y qué le frena", (l) => l.r.dolor],
  ["Si todo sigue igual", (l) => l.r.diciembre],
  ["Qué intentó", (l) => l.r.intentos],
  ["Qué necesita", (l) => l.r.falta],
  ["Sigue a Paula", (l) => l.r.sigue],
  ["Origen", (l) => l.fuente],
  ...["Primera visita", "Aplicó desde", "Link"].map((dato): [string, (lead: Lead) => string] => [dato, (l) => l.origen.find(([nombre]) => nombre === dato)?.[1] ?? ""]),
  ["Dispositivo", (l) => l.dispositivo],
  ["Abrió WhatsApp", (l) => l.pasos.whatsapp],
  ["Escribió", (l) => l.pasos.escribio],
  ["Agendó", (l) => l.pasos.agendo],
  ["Abrió su roadmap", (l) => l.pasos.roadmap],
  ["Leyó %", (l) => l.pasos.leido],
  ["Terminó el roadmap", (l) => l.pasos.termino],
  ["Precio USD", (l) => (conPlata(l) ? precioDe(l) : null)],
  ["Cobrado USD", (l) => (conPlata(l) ? cobradoDe(l) : null)],
  ["Falta USD", (l) => (conPlata(l) ? faltaDe(l) : null)],
];

/** One cell. People write these texts: a leading «=» would run as a formula in Excel. Phones keep their «+». */
function celda(valor: string | number | null | undefined): string {
  const texto = String(valor ?? "");
  const seguro = /^[=@\t\r-]/.test(texto) || /^\+(?!\d+$)/.test(texto) ? `'${texto}` : texto;
  return `"${seguro.replaceAll('"', '""')}"`;
}

/** Every lead in a spreadsheet, for Excel in Spanish (semicolons) and Google Sheets. */
export async function GET(): Promise<Response> {
  if (!(await haySesion())) return new Response("Entrá al panel para descargarla.", { status: 401 });
  const [fichas, compras] = await Promise.all([leerFichas(), leerCompras()]);
  if (!fichas) return new Response("No se pudieron leer los leads. Probá de nuevo.", { status: 502 });
  const dia = hoy();
  const filas = [COLUMNAS.map(([nombre]) => celda(nombre)), ...fichas.map((f) => armarLead(f, dia, compras)).map((l) => COLUMNAS.map(([, de]) => celda(de(l))))];
  // The mark at the start tells Excel the accents are UTF-8.
  return new Response(`\uFEFF${filas.map((fila) => fila.join(";")).join("\r\n")}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leads-paula-${dia}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
