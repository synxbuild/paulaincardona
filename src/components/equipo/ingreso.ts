// Reglas del ingreso manual (/equipo/ingresos). Las usan el formulario y el servidor: el servidor no confía en el navegador.

import type { IngresoGuardado } from "@/lib/panel";
import { linkChat } from "@/lib/whatsapp";
import { TICKETS, enPesos, esCloser, esTicket, leerReserva, type Closer, type Ticket } from "./contenido";
import { diaDe } from "./vencimientos";

export const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
/** El «pago» de un ingreso manual: lo arma el servidor con el id que genera el formulario. */
export const PAGO_MANUAL = /^manual-[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export const MAXIMO_DOLARES = 100_000;
export const MAXIMO_PESOS = 100_000_000;
/** Antes de este lanzamiento no hay nada que cargar: una fecha anterior es un error de tipeo. */
const PRIMER_DIA = "2026-12-01";
/** Vercel corta el cuerpo de una función en 4,5 MB: el archivo tiene que entrar con lo demás. */
export const LIMITE_ARCHIVO = 4 * 1024 * 1024;

/** Lo único que se acepta como comprobante, con el tipo que se le devuelve al abrirlo. */
export const TIPOS = { pdf: "application/pdf", jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;
export type Extension = keyof typeof TIPOS;

/** Qué es el archivo según sus primeros bytes. El tipo y el nombre que declara el navegador no cuentan. */
export function extensionDe(bytes: Uint8Array): Extension | null {
  const empieza = (...firma: number[]) => firma.every((b, i) => bytes[i] === b);
  if (empieza(0x25, 0x50, 0x44, 0x46, 0x2d)) return "pdf";
  if (empieza(0xff, 0xd8, 0xff)) return "jpg";
  if (empieza(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "png";
  // «RIFF», cuatro bytes de largo y «WEBP».
  if (empieza(0x52, 0x49, 0x46, 0x46) && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return "webp";
  return null;
}

/** El comprobante tal como se guarda: nunca viene de la dirección ni del navegador. */
export const RUTA_COMPROBANTE = /^comprobantes\/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(pdf|jpg|png|webp)$/;

/** «1.997» y «1,997» marcan miles, no centavos: igual que en el resto del panel. */
const CON_MILES = /^\d{1,3}([.,]\d{3})+$/;

/** Lo escrito, como número con hasta dos decimales: «1.997», «187,5» o «1.234,50». NaN si no se entiende. */
export function aNumero(texto: string): number {
  const limpio = texto.trim().replace(/,$/, "");
  const sinMiles = CON_MILES.test(limpio) ? limpio.replace(/[.,]/g, "") : /^\d{1,3}(\.\d{3})+,\d{1,2}$/.test(limpio) ? limpio.replaceAll(".", "") : limpio;
  const numero = sinMiles.replace(",", ".");
  return /^\d+(\.\d{1,2})?$/.test(numero) ? Number(numero) : NaN;
}

/** Un monto positivo. Null si no se entiende. */
export function leerMonto(texto: string): number | null {
  const monto = aNumero(texto);
  return monto > 0 ? monto : null;
}

/** Lo que quedó después de borrar un pedazo de lo de antes. */
function esBorrado(texto: string, antes: string): boolean {
  if (texto.length >= antes.length) return false;
  let iguales = 0;
  while (iguales < texto.length && texto[iguales] === antes[iguales]) iguales++;
  return antes.endsWith(texto.slice(iguales));
}

/**
 * Lo que se va escribiendo en un campo de plata, con el punto de los miles puesto solo: «100000» queda «100.000».
 * La coma marca los centavos. Un punto recién escrito también, hasta que lo siguen tres números: ahí eran miles.
 * «antes»: lo que decía el campo, para no confundir un punto escrito con uno que quedó al borrar.
 */
export function escribirMonto(texto: string, antes = ""): string {
  // Sin la coma, los centavos se pegarían a los pesos: «100,50» no puede pasar a ser «10.050».
  if (antes.includes(",") && antes.replace(",", "") === texto) return antes.split(",")[0];
  const limpio = texto.replace(/[^\d.,]/g, "");
  const conComa = esBorrado(texto, antes) ? limpio : limpio.replace(/\.(\d{0,2})$/, ",$1");
  const coma = conComa.lastIndexOf(",");
  let entero = (coma < 0 ? conComa : conComa.slice(0, coma)).replace(/\D/g, "").replace(/^0+(?=\d)/, "");
  let centavos = coma < 0 ? null : conComa.slice(coma + 1).replace(/\D/g, "");
  if (centavos?.length === 3 && Number(entero) > 0) {
    entero += centavos;
    centavos = null;
  }
  if (entero === "" && centavos === null) return "";
  const miles = (entero || "0").replace(/\B(?=(\d{3})+$)/g, ".");
  return centavos === null ? miles : `${miles},${centavos.slice(0, 2)}`;
}

/** Un monto guardado, como se muestra en un campo. */
export const montoEnCampo = (monto: number | null) => (monto === null ? "" : escribirMonto(String(monto)));

export function leerCorreo(texto: string): string | null {
  const correo = texto.trim().toLowerCase();
  return correo.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) ? correo : null;
}

/**
 * Su WhatsApp, siempre igual escrito: «+5491133029281». Sin «+» ni código de país se toma como de Argentina, con o sin 0, 9 y 15.
 * Null si faltan o sobran números.
 */
export function leerTelefono(texto: string): string | null {
  // Copiado de WhatsApp, el número trae marcas invisibles de dirección (\p{Cf}) y un guion que no corta (U+2011):
  // cualquier espacio o guion separa.
  const limpio = texto.normalize("NFKC").replace(/\p{Cf}/gu, "").trim().replace(/^00/, "+");
  if (!/^\+?[\d\s\p{Zs}\p{Pd}().]+$/u.test(limpio)) return null;
  const digitos = limpio.replace(/\D/g, "");
  const conPais = limpio.startsWith("+") || (digitos.startsWith("54") && digitos.length > 11) ? digitos : `54${digitos}`;
  const numero = linkChat(conPais).replace(/\D/g, "");
  // Ningún código de área empieza con 15: es un celular al que le falta el suyo.
  return (numero.startsWith("54") ? /^549(?!15)\d{10}$/ : /^\d{8,15}$/).test(numero) ? `+${numero}` : null;
}

export type Que = Ticket | "reserva";

/** Cómo pagó. Se guarda el id. */
export const MEDIOS = { mercadopago: "Mercado Pago", transferencia: "Transferencia", efectivo: "Efectivo", otro: "Otro" } as const;
export type Medio = keyof typeof MEDIOS;
export const esMedio = (valor: unknown): valor is Medio => typeof valor === "string" && Object.hasOwn(MEDIOS, valor);

/** Cómo salió cada paso al guardar: «hecho» incluye lo que ya estaba hecho. */
export type EstadoPaso = "hecho" | "fallo" | "sin-configurar";
export type Entrega = { mail: EstadoPaso; acceso: EstadoPaso };

/** Lo que /equipo/ingresos/guardar le contesta al formulario: a qué lead fue el pago, cómo salieron el mail y el acceso, o qué decirle al closer. */
export type RespuestaIngreso = { ok: true; lead: string | null; entrega: Entrega | null; /** Se guardó, pero la base todavía no tiene dónde poner el teléfono. */ sinTelefono: boolean } | { ok: false; error: string; /** Parece un pago ya cargado: se guarda solo si el closer lo confirma. */ repetido?: boolean };

export type DatosIngreso = {
  id: string;
  email: string;
  /** Nombre y apellido: sin nombre Tiendup no crea a la persona. */
  nombre: string;
  telefono: string;
  medio: Medio;
  que: Que;
  /** Lo que pagó, en la moneda en que lo pagó. */
  moneda: "usd" | "ars";
  monto: number;
  /** En dólares, si pagó en pesos. */
  equivalente: number | null;
  /** Cuándo pagó, si no fue hoy. */
  fecha: string | null;
  closer: Closer;
};

/**
 * Lo que viene del formulario, ya revisado. Si algo está mal devuelve qué decirle al closer: no se guarda nada a medias.
 * «hoy»: el día en Argentina, «2026-12-20».
 */
export function validarIngreso(campos: (nombre: string) => unknown, hoy: string): DatosIngreso | { error: string } {
  const texto = (nombre: string) => (typeof campos(nombre) === "string" ? (campos(nombre) as string) : "");
  const id = texto("id");
  if (!UUID.test(id)) return { error: "Algo salió mal con el formulario. Recargá la página y probá de nuevo." };
  const email = leerCorreo(texto("email"));
  if (!email) return { error: "Revisá el mail: no parece válido." };
  const nombre = texto("nombre").trim().replace(/\s+/g, " ");
  if (nombre.length < 3 || nombre.length > 100 || !nombre.includes(" ") || /[\u0000-\u001f<>@]/.test(nombre)) return { error: "Poné nombre y apellido." };
  const telefono = leerTelefono(texto("telefono"));
  if (!telefono) return { error: "Revisá el WhatsApp: va con código de área. Si es de otro país, empezá con + y el código del país." };
  const medio = texto("medio");
  if (!esMedio(medio)) return { error: "Elegí cómo pagó." };
  const que = texto("que");
  if (que !== "reserva" && !esTicket(que)) return { error: "Elegí qué pagó." };
  const moneda = texto("moneda");
  if (moneda !== "usd" && moneda !== "ars") return { error: "Elegí en qué moneda pagó." };
  if (que === "reserva" && moneda !== "ars") return { error: "Las reservas son en pesos." };
  const monto = leerMonto(texto("monto"));
  if (monto === null) return { error: "Revisá el monto: tiene que ser un número mayor a cero." };
  if (monto > (moneda === "usd" ? MAXIMO_DOLARES : MAXIMO_PESOS)) return { error: "Ese monto es demasiado alto. Revisalo." };
  if (que === "reserva" && !Number.isInteger(monto)) return { error: "El monto de una reserva va en pesos, sin centavos." };
  const equivalente = moneda === "ars" ? leerMonto(texto("equivalente")) : null;
  if (moneda === "ars" && equivalente === null) return { error: "Poné cuántos dólares son: el panel suma todo en dólares." };
  if (equivalente !== null && equivalente > MAXIMO_DOLARES) return { error: "Ese monto en dólares es demasiado alto. Revisalo." };
  const dia = texto("cuando") || hoy;
  const mediodia = /^\d{4}-\d{2}-\d{2}$/.test(dia) ? Date.parse(`${dia}T12:00:00-03:00`) : NaN;
  if (Number.isNaN(mediodia) || dia > hoy || dia < PRIMER_DIA) return { error: "Revisá cuándo pagó: tiene que ser hoy o un día anterior." };
  const closer = texto("closer");
  if (!esCloser(closer)) return { error: "Elegí quién lo carga." };
  return { id, email, nombre, telefono, medio, que, moneda, monto, equivalente, fecha: dia === hoy ? null : new Date(mediodia).toISOString(), closer };
}

/** Cómo se guarda en «compras»: los mismos «nivel» y «monto» que una venta de Whop. */
export function aCompra({ id, que, moneda, monto, equivalente, email, nombre, telefono, medio, fecha }: DatosIngreso) {
  return {
    ...(fecha ? { fecha } : {}),
    pago: `manual-${id}`,
    email,
    nombre,
    telefono,
    medio,
    nivel: que === "reserva" ? `reserva-${monto}` : que,
    monto: moneda === "usd" ? monto : equivalente,
    pesos: moneda === "ars" ? monto : null,
  };
}

type Pagado = { email: string; nivel: string; monto: number | null; pesos?: number | null };
const claveDe = (nivel: string) => (leerReserva(nivel) ? "reserva" : nivel);

/** Qué toca una corrección. Con otro mail o otro ticket hay que volver a entregar; con otro monto, rehacer la cuenta del lead. */
export const queCambia = (antes: Pagado, ahora: Pagado) => ({
  mail: antes.email.toLowerCase() !== ahora.email.toLowerCase(),
  ticket: claveDe(antes.nivel) !== claveDe(ahora.nivel),
  monto: Number(antes.monto ?? 0) !== Number(ahora.monto ?? 0) || Number(antes.pesos ?? 0) !== Number(ahora.pesos ?? 0),
});

/** Lo que dice una compra, en palabras: el ticket, o «Reserva $100.000». */
export function queDice(nivel: string): string {
  const reserva = leerReserva(nivel);
  if (reserva) return `Reserva ${enPesos(reserva.pesos)}${reserva.ticket ? ` · ${TICKETS[reserva.ticket].nombre}` : ""}`;
  return esTicket(nivel) ? TICKETS[nivel].nombre : `Nivel ${nivel}`;
}

/** Una línea de la lista de /equipo/ingresos, lista para mostrar. */
export type FilaIngreso = {
  pago: string;
  /** Para ordenar, y escrita. */
  fecha: string;
  cuando: string;
  email: string;
  /** El lead que le tocó, si hay uno. */
  lead: { id: string; nombre: string } | null;
  que: string;
  nombre: string;
  /** Para abrir su WhatsApp: el que se cargó, o el de su lead. */
  telefono: string;
  chat: string;
  /** Cómo pagó, escrito; «Whop» para las de Whop. */
  medio: string;
  dolares: number | null;
  pesos: number | null;
  origen: "whop" | "manual";
  cargo: Closer | null;
  comprobante: boolean;
  mail: boolean;
  acceso: boolean;
  anulada: boolean;
  /** Lo que se cargó, como va en el formulario, para corregirlo. Null en los de Whop y en los anulados. */
  editar: { que: Que | ""; moneda: "usd" | "ars"; monto: string; equivalente: string; medio: Medio | ""; dia: string } | null;
};

const CUANDO = new Intl.DateTimeFormat("es-AR", { timeZone: "America/Argentina/Buenos_Aires", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

export function armarFila(c: IngresoGuardado, nombres: Map<string, string>, telefonos = new Map<string, string>()): FilaIngreso {
  const nombre = c.aplicacion ? nombres.get(c.aplicacion) : undefined;
  const telefono = c.telefono || (c.aplicacion && telefonos.get(c.aplicacion)) || "";
  const manual = c.pago.startsWith("manual-");
  const pesos = c.pesos ?? null;
  return {
    pago: c.pago,
    fecha: c.fecha,
    cuando: CUANDO.format(new Date(c.fecha)),
    email: c.email,
    lead: c.aplicacion && nombre !== undefined ? { id: c.aplicacion, nombre } : null,
    que: queDice(c.nivel),
    nombre: c.nombre ?? "",
    telefono,
    chat: telefono && linkChat(telefono),
    medio: esMedio(c.medio) ? MEDIOS[c.medio] : manual ? "A mano" : "Whop",
    dolares: c.monto,
    // A reservation from Whop only says its pesos in its «nivel».
    pesos: c.pesos ?? leerReserva(c.nivel)?.pesos ?? null,
    origen: manual ? "manual" : "whop",
    cargo: c.cargada_por ?? null,
    comprobante: Boolean(c.comprobante),
    mail: Boolean(c.mail_en),
    acceso: Boolean(c.acceso_en),
    anulada: Boolean(c.anulada),
    editar:
      manual && !c.anulada
        ? {
            que: leerReserva(c.nivel) ? "reserva" : esTicket(c.nivel) ? c.nivel : "",
            moneda: pesos === null ? "usd" : "ars",
            monto: montoEnCampo(pesos ?? c.monto),
            equivalente: pesos === null ? "" : montoEnCampo(c.monto),
            medio: esMedio(c.medio) ? c.medio : "",
            dia: diaDe(c.fecha),
          }
        : null,
  };
}
