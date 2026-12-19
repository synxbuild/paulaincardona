// Preguntas de la aplicación y cómo se califica a cada persona.
// Lo usan el formulario (navegador) y la acción del servidor: el puntaje SIEMPRE se calcula
// en el servidor con esta misma lista, así nadie puede mandarse un puntaje inventado.
//
// Formulario y rangos: propuesta del equipo y reuniones del 18/12 (Fran revisó cada pregunta).
//
// Tres tipos de pregunta:
//  · «unica»: una opción (al tocarla pasa sola a la siguiente).
//  · «multiple»: una o varias opciones, con botón «Siguiente».
//  · «abierta»: texto libre, con botón «Siguiente». El roadmap cita estas respuestas.
//
// Cómo se califica:
//  · Algunas opciones suman «puntos». La suma da la temperatura: caliente, tibia o fría.
//  · La pregunta de inversión define el camino (y con él, a dónde va la persona al terminar):
//      whatsapp     → WhatsApp del equipo: le mandan el Loom con el precio y la califican
//                     (menos de USD 250 y de 250 a 500: el equipo las distingue por «inversion»)
//      llamada      → agenda la llamada directo
//      alto-ticket  → agenda la llamada, marcada como perfil alto
//  · Las preguntas de nivel y de área definen el roadmap (3 × 3 = 9). Sus ids son los de
//    src/components/roadmap/perfiles.ts: los textos se cambian libremente, los ids no.

export type Camino = "whatsapp" | "llamada" | "alto-ticket";
export type Temperatura = "caliente" | "tibia" | "fria";

export type Opcion = {
  id: string;
  texto: string;
  /** Una línea debajo del texto, para explicar la opción. */
  detalle?: string;
  puntos?: number;
  /** Solo en la pregunta de inversión. */
  camino?: Camino;
  /** En las de varias opciones: marcarla desmarca las demás («Todavía nada»). */
  sola?: boolean;
};

type Base = { id: string; titulo: string; ayuda?: string };

export type Pregunta =
  | (Base & { tipo: "unica" | "multiple"; opciones: Opcion[] })
  | (Base & { tipo: "abierta"; ejemplo: string; minimo: number; maximo: number });

export const PREGUNTAS: Pregunta[] = [
  {
    id: "nivel",
    tipo: "unica",
    titulo: "¿En qué nivel de manifestación sentís que estás hoy?",
    ayuda: "Con esto armamos tu roadmap personalizado.",
    opciones: [
      { id: "hacer", texto: "HACER", detalle: "Estoy aprendiendo y probando técnicas, pero todavía no veo cambios" },
      { id: "sentir", texto: "SENTIR", detalle: "Hago el trabajo, lo siento y me conecto. Logré algunos resultados, pero no los que quiero" },
      { id: "ser", texto: "SER", detalle: "Estoy empezando a ser esa persona. Ya tuve resultados, pero no logro mantenerlos" },
    ],
  },
  {
    id: "area",
    tipo: "unica",
    titulo: "¿Qué área querés transformar primero en tu 2027?",
    opciones: [
      { id: "dinero", texto: "Dinero y vocación", detalle: "Tus ingresos, tu trabajo o tu emprendimiento" },
      { id: "amor", texto: "Amor y vínculos", detalle: "Tu pareja, tu familia y cómo te tratás a vos" },
      { id: "salud", texto: "Salud interna y externa", detalle: "Tu mentalidad, tu energía y tu cuerpo" },
    ],
  },
  {
    id: "deseo",
    tipo: "abierta",
    titulo: "Contame con lujo de detalles qué querés manifestar en 2027.",
    ayuda: "Escribilo como si ya hubiera pasado. Lo vas a encontrar en tu roadmap.",
    ejemplo: "Por ejemplo: vivo de lo que amo, gano…",
    minimo: 10,
    maximo: 600,
  },
  {
    id: "dolor",
    tipo: "abierta",
    titulo: "¿Qué está pasando hoy en esa área, y qué creés que te está impidiendo tener los resultados que deseás?",
    ayuda: "Con tus palabras: lo que ya no querés seguir viviendo y lo que sentís que te frena.",
    ejemplo: "Hoy me pasa que…",
    minimo: 10,
    maximo: 600,
  },
  {
    id: "intentos",
    tipo: "multiple",
    titulo: "¿Qué intentaste hasta ahora para cambiarlo?",
    ayuda: "Podés marcar varias.",
    opciones: [
      { id: "gratis", texto: "Contenido gratis (redes, YouTube)" },
      { id: "libros", texto: "Libros" },
      // Ya invirtió en sí misma: le resulta más fácil volver a hacerlo.
      { id: "cursos", texto: "Cursos o programas pagos", puntos: 2 },
      { id: "terapia", texto: "Terapia o mentorías", puntos: 2 },
      { id: "nada", texto: "Todavía nada", sola: true },
    ],
  },
  {
    id: "falta",
    tipo: "unica",
    titulo: "¿Qué creés que necesitás para obtener el resultado que deseás?",
    opciones: [
      { id: "pasos", texto: "Saber exactamente qué hacer, paso a paso" },
      { id: "persona", texto: "Convertirme en la persona que ya lo tiene" },
      { id: "sosten", texto: "Constancia y alguien que me sostenga" },
      { id: "comunidad", texto: "Una comunidad en el mismo camino" },
      { id: "paula", texto: "Acompañamiento personalizado de Paula" },
    ],
  },
  {
    id: "diciembre",
    tipo: "abierta",
    titulo: "Si llegás a diciembre de 2027 y tu vida sigue igual, ¿cómo te sentirías?",
    ayuda: "Lo primero que te salga.",
    ejemplo: "Me sentiría…",
    minimo: 5,
    maximo: 300,
  },
  {
    id: "sigue",
    tipo: "unica",
    titulo: "¿Hace cuánto seguís a Paula?",
    opciones: [
      { id: "menos-3m", texto: "Menos de 3 meses", puntos: 1 },
      { id: "3m-1a", texto: "Entre 3 meses y 1 año", puntos: 2 },
      { id: "mas-1a", texto: "Más de 1 año", puntos: 3 },
      { id: "alumna", texto: "Ya fui o soy alumna", puntos: 3 },
    ],
  },
  {
    id: "inversion",
    tipo: "unica",
    titulo: "¿Cuánto estás dispuesta a invertir en vos en 1 año entero, para que 2027 sea el año que cambie tu vida?",
    ayuda: "No hay respuesta correcta: es para recomendarte el camino que va con vos.",
    opciones: [
      { id: "menos-250", texto: "Menos de USD 250", puntos: 1, camino: "whatsapp" },
      { id: "250-500", texto: "Entre USD 250 y USD 500", puntos: 2, camino: "whatsapp" },
      { id: "500-2000", texto: "Entre USD 500 y USD 2.000", puntos: 3, camino: "llamada" },
      { id: "mas-2000", texto: "Más de USD 2.000", puntos: 3, camino: "alto-ticket" },
    ],
  },
];

/**
 * Pasos que cuenta el panel del equipo: 0 es ver la página, de ahí uno por pregunta, después los datos de contacto
 * y este último, la aplicación enviada.
 */
export const PASO_ENVIADA = PREGUNTAS.length + 2;

/** Desde cuántos puntos una persona es caliente o tibia (el máximo hoy es 8). */
export const UMBRAL = { caliente: 7, tibia: 4 };

/** Las varias opciones viajan en un solo campo, separadas por comas. */
export const SEPARADOR = ",";

export type Calificacion = {
  puntos: number;
  maximo: number;
  temperatura: Temperatura;
  camino: Camino;
  /** Perfil del roadmap, «área-nivel»: por ejemplo, «dinero-hacer». */
  perfil: string;
};

/** Ordena y limpia una respuesta. Devuelve null si no es válida para su pregunta. */
export function normalizar(pregunta: Pregunta, valor: string): string | null {
  if (pregunta.tipo === "abierta") {
    const texto = valor.replace(/\s+/g, " ").trim().slice(0, pregunta.maximo);
    return texto.length >= pregunta.minimo ? texto : null;
  }
  const ids = pregunta.tipo === "unica" ? [valor] : [...new Set(valor.split(SEPARADOR).filter(Boolean))];
  const elegidas = pregunta.opciones.filter((o) => ids.includes(o.id));
  if (elegidas.length === 0 || elegidas.length !== ids.length) return null;
  if (elegidas.length > 1 && elegidas.some((o) => o.sola)) return null;
  return elegidas.map((o) => o.id).join(SEPARADOR);
}

/** Calcula la calificación con respuestas ya normalizadas. */
export function calificar(respuestas: Record<string, string>): Calificacion | null {
  let puntos = 0;
  let maximo = 0;
  let camino: Camino | undefined;

  for (const pregunta of PREGUNTAS) {
    if (pregunta.tipo === "abierta") continue;
    const ids = (respuestas[pregunta.id] ?? "").split(SEPARADOR);
    const elegidas = pregunta.opciones.filter((o) => ids.includes(o.id));
    if (elegidas.length === 0) return null;
    // Con varias opciones cuenta la de más puntos: «hizo cursos» pesa igual con o sin libros.
    puntos += Math.max(...elegidas.map((o) => o.puntos ?? 0));
    maximo += Math.max(...pregunta.opciones.map((o) => o.puntos ?? 0));
    camino = elegidas.find((o) => o.camino)?.camino ?? camino;
  }
  if (!camino) return null;

  const temperatura: Temperatura = puntos >= UMBRAL.caliente ? "caliente" : puntos >= UMBRAL.tibia ? "tibia" : "fria";
  return { puntos, maximo, temperatura, camino, perfil: `${respuestas.area}-${respuestas.nivel}` };
}

/** Cada respuesta en texto, con el id de su pregunta: para que el equipo la lea sin traducir ids. */
export function respuestasEnTexto(respuestas: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    PREGUNTAS.map((p) => {
      const valor = respuestas[p.id] ?? "";
      if (p.tipo === "abierta") return [p.id, valor];
      const ids = valor.split(SEPARADOR);
      return [p.id, p.opciones.filter((o) => ids.includes(o.id)).map((o) => o.texto).join(", ")];
    }),
  );
}

/** Pregunta y respuesta en texto, en orden. */
export function respuestasLegibles(respuestas: Record<string, string>) {
  const texto = respuestasEnTexto(respuestas);
  return PREGUNTAS.map((p) => ({ id: p.id, pregunta: p.titulo, respuesta: texto[p.id] }));
}
