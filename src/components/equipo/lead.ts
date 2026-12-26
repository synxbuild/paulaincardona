// Arma cada lead para el panel: pasa lo guardado a textos listos para leer. Corre en el servidor, así las fechas
// salen siempre en hora de Argentina y el navegador no tiene que calcular nada.

import { PREGUNTAS, type Camino, type Temperatura } from "@/components/aplicar/preguntas";
import type { CompraGuardada, FichaGuardada, Movimiento, Origen, Utm } from "@/lib/panel";
import { fuenteDe as canalDe, piezaDeInstagram, type Fuente } from "@/lib/fuente";
import { linkChat } from "@/lib/whatsapp";
import { queDice } from "./ingreso";
import { escribirDia, vencimientos } from "./vencimientos";
import { CLOSERS, ESTADOS, TICKETS, esTicket, leerReserva, type Closer, type Estado, type Motivo, type Ticket } from "./contenido";

export type Hecho = { texto: string; cuando: string; nota?: string };

/** Lo que pagó en Whop para guardar su lugar. El ticket lo define el closer. */
export type Reserva = { pago: string; email: string; pesos: number; ticket: Ticket | null; cuando: string; /** Cargada a mano, no en Whop. */ manual: boolean };

/** Un pago cargado a mano en /equipo/ingresos. «comprobante»: hay archivo para ver. */
export type PagoAMano = { pago: string; que: string; reserva: boolean; cuando: string; comprobante: boolean };

/** Una vez que el mail del roadmap salió (o falló): el primero y cada reenvío. «motivo» solo si falló. */
export type Envio = { tipo: "mail" | "reenvio"; ok: boolean; motivo: string; cuando: string; /** Desde el panel; si no, lo pidió la persona. */ equipo: boolean };

export type Lead = {
  id: string;
  codigo: string;
  nombre: string;
  email: string;
  telefono: string;
  pais: string;
  trato: string;
  /** Día en que aplicó, «2026-12-19», y la fecha escrita. */
  dia: string;
  cuando: string;
  /** La fecha exacta, para ordenar, y cuánto hace que aplicó. */
  fecha: string;
  minutos: number;
  hace: string;
  camino: Camino;
  /**
   * Aplicó al programa. False: solo pidió el roadmap de regalo, que no pregunta la inversión. Si el equipo la
   * contacta o compra, pasa a ser un lead como los demás.
   */
  programa: boolean;
  /**
   * Pidió el roadmap de regalo. Se sabe por las respuestas, que solo ese formulario hace (nivel, área, deseo y diciembre):
   * no cambia cuando el equipo la contacta o compra, a diferencia de «programa».
   */
  delRoadmap: boolean;
  /** Mail del roadmap y reenvíos, del más viejo al más nuevo. Vacío en lo anterior a que se anotaran. */
  envios: Envio[];
  temperatura: Temperatura;
  puntos: number;
  maximo: number;
  inversion: string;
  compradora: boolean;
  estado: Estado;
  asignada: Closer | null;
  motivo: Motivo | null;
  venta: number | null;
  /** Precio de venta acordado, en USD. Null: vale el de lista de su ticket (ver dinero.ts). */
  precio: number | null;
  /** Suma en USD de sus pagos vigentes, reservas incluidas, y la parte que son reservas. Null: no tiene ningún pago. */
  pagado: number | null;
  senado: number;
  /** Alguno de esos pagos es de un ticket. */
  pagoTicket: boolean;
  /** Qué compró. Null si todavía no se anotó. */
  ticket: Ticket | null;
  reservas: Reserva[];
  /** Todo lo que se cargó a mano para este lead, también las reservas. */
  manuales: PagoAMano[];
  /** Hasta cuándo dura su acceso del ticket de USD 247, que nadie corta solo. Null si no tiene ese ticket o tiene uno mayor. */
  accesoHasta: { dia: string; cortada: boolean } | null;
  /** Próximo contacto: para el campo de fecha, escrito, y si ya hay que hacerlo. */
  proximo: { campo: string; cuando: string; urgencia: "vencido" | "hoy" | "despues" } | null;
  chat: string;
  roadmap: string | null;
  /** Respuestas por id de pregunta, en texto. */
  r: Record<string, string>;
  /** Detalle de las opciones elegidas en nivel y área. */
  detalle: { nivel: string; area: string };
  /** Cada pregunta tal como la leyó: los dos formularios no preguntan igual, y los textos cambian. */
  preguntas: Record<string, string>;
  /** Respuestas de preguntas que ya no están en el formulario. */
  otras: { pregunta: string; respuesta: string }[];
  fuente: string;
  /** De dónde vino, en cuatro palabras (lib/fuente.ts): Instagram, webinar, otro link u orgánico. */
  canal: Fuente;
  /** De Instagram: la pieza (bio, historias, dm…); «sin pieza» si el link no la traía. */
  pieza: string;
  /** Dijo que puede invertir USD 500 o más: va a la cola de calendarios, no a la llamada de Fran. */
  desde500: boolean;
  /** El link con marca con el que abrió el formulario: «webinar/qr-1». */
  link: string;
  origen: [string, string][];
  dispositivo: string;
  ciudad: string;
  pasos: {
    whatsapp: string;
    escribio: string;
    calendario: string;
    agendo: string;
    roadmap: string;
    /** Días distintos en que lo abrió. */
    visitas: number;
    /** Cuánto leyó, de 0 a 100. */
    leido: number;
    termino: string;
    practica: number;
    firma: string;
    pdf: string;
    /** Tapped «Quiero aplicar» at the end of her roadmap (tracked since 23/12/2026). */
    tocoAplicar: string;
    /** Opened WhatsApp from her roadmap; the other WhatsApp taps (form, agenda) do not count. */
    whatsappRoadmap: string;
    compro: string;
  };
  /** Her application carries utm_source=roadmap: she came through the «Quiero aplicar» link. */
  desdeRoadmap: boolean;
  /** Minutos entre la aplicación y el primer contacto del equipo. */
  respuesta: number | null;
  historial: Hecho[];
};

/** Las respuestas de inversión que mandan a la agenda del equipo (500 o más), sin importar a dónde vaya hoy quien responde menos. */
const INVERSION = PREGUNTAS.find((p) => p.id === "inversion");
const DE_500_O_MAS = INVERSION && INVERSION.tipo !== "abierta" ? INVERSION.opciones.filter((o) => o.camino && o.camino !== "whatsapp").map((o) => o.texto) : [];

/** Ids que solo hace el formulario del regalo: el de venta nunca los guarda. */
const PREGUNTAS_SOLO_ROADMAP = ["nivel", "area", "deseo", "diciembre"];

/** «ok» o «error: motivo», y después de «|» la hora (ver anotarEnvio en panel.ts). */
function enviosDe(movimientos: Movimiento[]): Envio[] {
  return movimientos
    .filter((m) => m.tipo === "mail" || m.tipo === "reenvio")
    .map((m) => {
      const resultado = m.detalle.split("|")[0];
      return { tipo: m.tipo as Envio["tipo"], ok: resultado === "ok", motivo: resultado.replace(/^error:\s*/, ""), cuando: escribir(m.fecha), equipo: m.quien === "equipo" };
    })
    .reverse();
}

const ZONA = "America/Argentina/Buenos_Aires";
const CUANDO = new Intl.DateTimeFormat("es-AR", { timeZone: ZONA, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const DIA = new Intl.DateTimeFormat("en-CA", { timeZone: ZONA });
/** «2026-12-19 18:30»: el formato del campo de fecha, con un espacio en vez de la T. */
const CAMPO = new Intl.DateTimeFormat("sv-SE", { timeZone: ZONA, dateStyle: "short", timeStyle: "short" });

const escribir = (fecha: string) => CUANDO.format(new Date(fecha));

const CANALES: [RegExp, string][] = [
  [/^(ig|insta)/, "Instagram"],
  [/^(fb|face|meta)/, "Facebook"],
  [/mail|newsletter/, "Mail"],
  [/^(wa|whats)/, "WhatsApp"],
  [/^(tt|tiktok)/, "TikTok"],
  [/^(yt|youtu)/, "YouTube"],
  [/google|adwords/, "Google"],
  [/^webinar/, "Webinar"],
  [/instagram\./, "Instagram"],
  [/facebook\./, "Facebook"],
];

function canal(texto: string): string {
  const limpio = texto.toLowerCase();
  return CANALES.find(([patron]) => patron.test(limpio))?.[1] ?? texto;
}

/** De dónde vino, en una palabra. Vale lo primero que la trajo: el link con el que aplicó suele ser el del mail. */
function fuenteDe(origen: Origen | null | undefined): string {
  if (origen?.primera?.source) return canal(origen.primera.source);
  if (origen?.ultima?.source) return canal(origen.ultima.source);
  if (origen?.meta) return "Instagram o Facebook";
  if (origen?.referente) return canal(origen.referente);
  return "Directo o sin datos";
}

function describir(utm: Utm | undefined): string {
  if (!utm) return "";
  return [utm.source && canal(utm.source), utm.medium, utm.campaign, utm.content, utm.term].filter(Boolean).join(" · ");
}

/** Null si esa compra es de un ticket. */
export function reservaDe({ pago, email, nivel, fecha }: CompraGuardada): Reserva | null {
  const reserva = leerReserva(nivel);
  return reserva && { pago, email, ...reserva, cuando: escribir(fecha), manual: pago.startsWith("manual-") };
}

/** «vigentes»: todos los pagos que cuentan, de Whop y a mano, o null si no se pudieron leer. De ahí salen sus reservas. */
export function armarLead(fichaCruda: FichaGuardada, hoy: string, vigentes: CompraGuardada[] | null): Lead {
  const compras = vigentes ?? [];
  // Un pago a mano que se anuló, o que al corregirlo pasó a otra persona, ya no es suyo.
  const pagos = vigentes && new Set(vigentes.filter((c) => c.aplicacion === fichaCruda.id).map((c) => c.pago));
  const ficha = { ...fichaCruda, movimientos: fichaCruda.movimientos.filter((m) => !pagos || !esDePagoAnulado(m, pagos)) };
  const r = Object.fromEntries(ficha.respuestas.map((x) => [x.id ?? idDe(x.pregunta), x.respuesta]));
  const primero = (tipo: Movimiento["tipo"]) => {
    const hechos = ficha.movimientos.filter((m) => m.tipo === tipo);
    return hechos.length > 0 ? escribir(hechos[hechos.length - 1].fecha) : "";
  };
  const cuantos = (tipo: Movimiento["tipo"]) => ficha.movimientos.filter((m) => m.tipo === tipo).length;
  // La fecha del pago en Whop: lo anotado a mano se cuenta aparte, en «manuales».
  const enWhop = (m: Movimiento) => !m.detalle.startsWith("manual-");
  const comproEnWhop = ficha.movimientos.filter((m) => m.tipo === "compro" && enWhop(m));
  const termino = primero("termino");
  const contacto = ficha.movimientos.findLast((m) => m.quien && (m.tipo === "chat" || m.tipo === "escribio" || m.tipo === "estado" || m.tipo === "venta"));
  const { origen } = ficha;
  const minutos = Math.max(0, Math.floor((Date.now() - Date.parse(ficha.fecha)) / 60_000));
  const suyas = compras.filter((c) => c.aplicacion === ficha.id);
  const sumar = (cuales: CompraGuardada[]) => Math.round(cuales.reduce((suma, c) => suma + Number(c.monto ?? 0), 0) * 100) / 100;

  return {
    id: ficha.id,
    codigo: ficha.codigo,
    nombre: ficha.nombre,
    email: ficha.email,
    telefono: ficha.telefono,
    pais: ficha.pais ?? "",
    trato: ficha.trato,
    dia: DIA.format(new Date(ficha.fecha)),
    cuando: escribir(ficha.fecha),
    fecha: ficha.fecha,
    minutos,
    hace: haceDe(minutos),
    camino: ficha.camino,
    programa: ficha.inversion !== "" || ficha.estado !== "nueva",
    delRoadmap: PREGUNTAS_SOLO_ROADMAP.some((id) => id in r),
    envios: enviosDe(ficha.movimientos),
    temperatura: ficha.temperatura,
    puntos: ficha.puntos,
    maximo: ficha.maximo,
    inversion: ficha.inversion,
    compradora: ficha.compradora,
    estado: ficha.estado,
    asignada: ficha.asignada,
    motivo: ficha.motivo,
    venta: ficha.venta === null ? null : Number(ficha.venta),
    precio: ficha.precio == null ? null : Number(ficha.precio),
    pagado: suyas.length > 0 ? sumar(suyas) : null,
    senado: sumar(suyas.filter((c) => leerReserva(c.nivel))),
    pagoTicket: suyas.some((c) => esTicket(c.nivel)),
    ticket: ficha.estado === "compro" ? ticketDe(ficha) : null,
    reservas: compras.flatMap((c) => (c.aplicacion === ficha.id ? (reservaDe(c) ?? []) : [])),
    accesoHasta: accesoDe(compras, ficha.id, ficha.email),
    manuales: compras
      .filter((c) => c.aplicacion === ficha.id && c.pago.startsWith("manual-"))
      .map((c) => ({ pago: c.pago, que: queDice(c.nivel), reserva: leerReserva(c.nivel) !== null, cuando: escribir(c.fecha), comprobante: Boolean(c.comprobante) })),
    proximo: ficha.proximo ? proximoDe(ficha.proximo, ficha.estado, hoy) : null,
    chat: linkChat(ficha.telefono),
    roadmap: ficha.roadmap_url ?? null,
    r,
    detalle: { nivel: detalleDe("nivel", r.nivel), area: detalleDe("area", r.area) },
    preguntas: Object.fromEntries(ficha.respuestas.map((x) => [x.id ?? idDe(x.pregunta), x.pregunta])),
    otras: ficha.respuestas.filter((x) => !PREGUNTAS.some((p) => p.id === (x.id ?? idDe(x.pregunta)))),
    fuente: fuenteDe(origen),
    canal: canalDe(origen),
    pieza: piezaDeInstagram(origen),
    desde500: DE_500_O_MAS.includes(ficha.inversion),
    link: origen?.link ?? "",
    origen: (
      [
        ["Primera visita", describir(origen?.primera) || (origen?.meta ? "Un link de Instagram o Facebook" : "")],
        ["Aplicó desde", describir(origen?.ultima)],
        ["Link", origen?.link ?? ""],
        ["Venía de", origen?.referente ?? ""],
        ["Dispositivo", origen?.dispositivo ?? ""],
        ["Ciudad", [origen?.ciudad, ficha.pais].filter(Boolean).join(", ")],
      ] as [string, string][]
    ).filter(([, valor]) => valor),
    dispositivo: origen?.dispositivo ?? "Sin datos",
    ciudad: origen?.ciudad ?? "",
    pasos: {
      whatsapp: primero("whatsapp"),
      escribio: primero("escribio"),
      calendario: primero("calendario"),
      agendo: primero("agendo"),
      roadmap: primero("roadmap"),
      visitas: cuantos("roadmap"),
      leido: termino ? 100 : leidoDe(ficha.movimientos),
      termino,
      practica: cuantos("practica"),
      firma: primero("firma"),
      pdf: primero("pdf"),
      tocoAplicar: primero("aplicar"),
      whatsappRoadmap: primeroDe(ficha.movimientos, "whatsapp", "roadmap"),
      compro: comproEnWhop.length > 0 ? escribir(comproEnWhop[comproEnWhop.length - 1].fecha) : "",
    },
    desdeRoadmap: [origen?.primera, origen?.ultima].some((u) => u?.source?.toLowerCase() === "roadmap"),
    respuesta: contacto ? Math.max(0, Math.round((Date.parse(contacto.fecha) - Date.parse(ficha.fecha)) / 60_000)) : null,
    historial: [...ficha.movimientos.flatMap((m) => hechoDe(m) ?? []), { texto: "Completó el formulario", cuando: escribir(ficha.fecha) }],
  };
}

/** Date of the first time (the oldest movement; they come newest first) of that type and detail. */
function primeroDe(movimientos: Movimiento[], tipo: Movimiento["tipo"], detalle: string): string {
  const hecho = movimientos.findLast((m) => m.tipo === tipo && m.detalle === detalle);
  return hecho ? escribir(hecho.fecha) : "";
}

function accesoDe(compras: CompraGuardada[], id: string, email: string): Lead["accesoHasta"] {
  const [vence] = vencimientos(compras.filter((c) => c.aplicacion === id || c.email.toLowerCase() === email.toLowerCase()));
  return vence ? { dia: escribirDia(vence.fin), cortada: vence.cortada } : null;
}

/** La línea del historial de un pago a mano que ya no está entre los vigentes. */
const esDePagoAnulado = ({ tipo, detalle }: Movimiento, vigentes: Set<string>) => (tipo === "compro" || tipo === "reserva") && detalle.startsWith("manual-") && !vigentes.has(detalle);

/** Lo guardado antes de que cada respuesta llevara su id se reconoce por el texto de la pregunta. */
function idDe(pregunta: string): string {
  return PREGUNTAS.find((p) => p.titulo === pregunta)?.id ?? pregunta;
}

/** El último que se anotó. En las ventas de antes, que no lo tienen, sale del monto. */
function ticketDe({ movimientos, venta }: FichaGuardada): Ticket | null {
  const [ultima] = movimientos.filter((m) => m.tipo === "venta").sort((a, b) => b.fecha.localeCompare(a.fecha));
  const anotado = ultima?.detalle.split(":")[0] ?? String(Number(venta));
  return esTicket(anotado) ? anotado : null;
}

function haceDe(minutos: number): string {
  if (minutos < 1) return "recién";
  if (minutos < 60) return `hace ${minutos} min`;
  if (minutos < 24 * 60) return `hace ${Math.floor(minutos / 60)} h`;
  const dias = Math.floor(minutos / 1440);
  return `hace ${dias} ${dias === 1 ? "día" : "días"}`;
}

function detalleDe(id: string, respuesta: string | undefined): string {
  const pregunta = PREGUNTAS.find((p) => p.id === id);
  if (!pregunta || pregunta.tipo === "abierta") return "";
  return pregunta.opciones.find((o) => o.texto === respuesta)?.detalle ?? "";
}

function proximoDe(fecha: string, estado: Estado, hoy: string): Lead["proximo"] {
  const dia = DIA.format(new Date(fecha));
  // Con quien compró o no avanza ya no queda nada pendiente.
  const cerrado = estado === "compro" || estado === "descartada";
  return {
    campo: CAMPO.format(new Date(fecha)).replace(" ", "T"),
    cuando: escribir(fecha),
    urgencia: cerrado ? "despues" : dia < hoy ? "vencido" : dia === hoy ? "hoy" : "despues",
  };
}

/** Cada capítulo que leyó se guarda como «5-20»: vale el más lejano. */
function leidoDe(movimientos: Movimiento[]): number {
  const avances = movimientos
    .filter((m) => m.tipo === "capitulo")
    .map((m) => {
      const [capitulo, total] = m.detalle.split("-").map(Number);
      return total > 0 ? (capitulo / total) * 100 : 0;
    });
  return Math.min(100, Math.round(Math.max(0, ...avances)));
}

const DE_LA_PERSONA: Partial<Record<Movimiento["tipo"], string>> = {
  whatsapp: "Abrió WhatsApp para escribirnos",
  calendario: "Vio el calendario",
  agendo: "Agendó la llamada",
  roadmap: "Abrió su roadmap",
  termino: "Terminó de leer su roadmap",
  firma: "Firmó su decisión en el roadmap",
  pdf: "Guardó su roadmap en PDF",
  aplicar: "Tocó «Quiero aplicar» en su roadmap",
  practica: "Escribió en su práctica diaria",
  reserva: "Reservó su lugar en Whop",
  compro: "Pagó en Whop",
};

/** Una línea del historial. Los capítulos no van: ya se ven como avance de lectura. */
function hechoDe({ tipo, detalle, fecha }: Movimiento): Hecho | null {
  const base = { cuando: escribir(fecha) };
  if ((tipo === "compro" || tipo === "reserva") && detalle.startsWith("manual-")) return { ...base, texto: "Pago anotado a mano" };
  switch (tipo) {
    case "capitulo":
      return null;
    case "mail":
    case "reenvio": {
      const bien = detalle.startsWith("ok");
      return { ...base, texto: `${tipo === "mail" ? "Mail del roadmap" : "Reenvío del roadmap"}: ${bien ? "enviado" : "falló"}` };
    }
    case "whatsapp":
      return { ...base, texto: detalle === "roadmap" ? "Abrió WhatsApp desde su roadmap" : DE_LA_PERSONA.whatsapp! };
    case "nota":
      return { ...base, texto: "Nota", nota: detalle };
    case "chat":
      return { ...base, texto: "El equipo le abrió el chat" };
    case "escribio":
      return { ...base, texto: "Escribió por WhatsApp" };
    case "estado":
      return { ...base, texto: `Pasó a «${ESTADOS[detalle as Estado] ?? detalle}»` };
    case "venta": {
      const [ticket, monto] = detalle.split(":");
      return { ...base, texto: ["Venta", esTicket(ticket) && TICKETS[ticket].nombre, Number(monto) > 0 && `USD ${monto}`].filter(Boolean).join(" · ") };
    }
    case "asignada":
      return { ...base, texto: detalle ? `Asignado a ${CLOSERS[detalle as Closer] ?? detalle}` : "Quedó sin asignar" };
    case "proximo":
      return { ...base, texto: `Próximo contacto: ${escribir(detalle)}` };
    default:
      return { ...base, texto: DE_LA_PERSONA[tipo] ?? tipo };
  }
}
