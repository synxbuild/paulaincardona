// Preguntas de los dos formularios, el de venta (/aplicar) y el del regalo (/aplicar-roadmap), y cómo se califica a cada persona.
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
//  · Las preguntas de nivel y de área, que son solo del regalo, definen el roadmap (3 × 3 = 9). Sus ids son los de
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

/** El formulario de venta (/aplicar): califica a la persona y la manda a WhatsApp o a la agenda. */
export const PREGUNTAS_PROGRAMA: Pregunta[] = [
  {
    id: "dolor",
    tipo: "abierta",
    titulo: "¿Qué es lo que te gustaría concretar en este 2027 y qué sentís que este tiempo te estuvo frenando?",
    ayuda: "Contame con tus palabras, en un par de líneas.",
    ejemplo: "En 2027 me gustaría… y siento que me frenó…",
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
    id: "sigue",
    tipo: "unica",
    titulo: "¿Hace cuánto me conocés?",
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
    titulo: "¿Cuánto estás dispuesta a invertir en vos durante este año, para que en 2027 te vuelvas magnética y manifiestes todo lo que deseás?",
    ayuda: "No hay respuesta correcta: es para recomendarte el camino que va con vos.",
    opciones: [
      { id: "menos-250", texto: "Menos de USD 250", puntos: 1, camino: "whatsapp" },
      { id: "250-500", texto: "Entre USD 250 y USD 500", puntos: 2, camino: "whatsapp" },
      { id: "500-1000", texto: "Entre USD 500 y USD 1.000", puntos: 3, camino: "llamada" },
      { id: "1000-2000", texto: "Entre USD 1.000 y USD 2.000", puntos: 3, camino: "llamada" },
      { id: "mas-2000", texto: "Más de USD 2.000", puntos: 3, camino: "alto-ticket" },
    ],
  },
];

/** El formulario del regalo (/aplicar-roadmap): lo que el roadmap necesita para armarse. No califica ni filtra. */
export const PREGUNTAS_ROADMAP: Pregunta[] = [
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
];

/**
 * El regalo para Instagram (/aplicar-roadmap/ig): las mismas preguntas del roadmap y, al final, la de inversión del
 * formulario de venta, que define con qué closer agenda. El regalo de la comunidad (PREGUNTAS_ROADMAP) no cambia.
 */
export const PREGUNTAS_ROADMAP_IG: Pregunta[] = [...PREGUNTAS_ROADMAP, PREGUNTAS_PROGRAMA.find((p) => p.id === "inversion")!];

/** Todas, sin repetir: para que el panel pueda leer las respuestas de los dos formularios. */
export const PREGUNTAS: Pregunta[] = [
  ...PREGUNTAS_PROGRAMA,
  ...PREGUNTAS_ROADMAP.filter((p) => !PREGUNTAS_PROGRAMA.some((q) => q.id === p.id)),
];

/**
 * Con qué número cuenta el panel cada pantalla del formulario de venta: 0 es ver la página, 1 empezar a contestar la
 * primera pregunta, y de ahí uno por pantalla. El 2 no se usa: era de una pregunta que se quitó con el formulario ya
 * en marcha, y los demás no se corren para que las visitas guardadas sigan contando bien.
 */
export const pasoDe = (pantalla: number) => (pantalla === 0 ? 1 : pantalla + 2);

/** La última, después de las preguntas y de los datos de contacto: la aplicación enviada. */
export const PASO_ENVIADA = pasoDe(PREGUNTAS_PROGRAMA.length + 1);

/** Desde cuántos puntos una persona es caliente o tibia (el máximo hoy es 8). */
export const UMBRAL = { caliente: 7, tibia: 4 };

/**
 * La temperatura en proporción a lo que se puede sumar, con los mismos cortes que UMBRAL sobre el máximo de la venta (8).
 * La usa el regalo de Instagram, que puntúa menos preguntas (máximo 5): con UMBRAL tal cual, nunca sería caliente.
 */
export function temperaturaRelativa(puntos: number, maximo: number): Temperatura {
  const parte = maximo > 0 ? puntos / maximo : 0;
  return parte >= UMBRAL.caliente / 8 ? "caliente" : parte >= UMBRAL.tibia / 8 ? "tibia" : "fria";
}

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
export function calificar(respuestas: Record<string, string>, preguntas: Pregunta[]): Calificacion | null {
  let puntos = 0;
  let maximo = 0;
  let camino: Camino | undefined;

  for (const pregunta of preguntas) {
    if (pregunta.tipo === "abierta") continue;
    const ids = (respuestas[pregunta.id] ?? "").split(SEPARADOR);
    const elegidas = pregunta.opciones.filter((o) => ids.includes(o.id));
    if (elegidas.length === 0) return null;
    // Con varias opciones cuenta la de más puntos: «hizo cursos» pesa igual con o sin libros.
    puntos += Math.max(...elegidas.map((o) => o.puntos ?? 0));
    maximo += Math.max(...pregunta.opciones.map((o) => o.puntos ?? 0));
    camino = elegidas.find((o) => o.camino)?.camino ?? camino;
  }
  // El regalo no pregunta la inversión: si después escribe, la atiende el equipo por WhatsApp.
  camino ??= "whatsapp";

  const temperatura: Temperatura = puntos >= UMBRAL.caliente ? "caliente" : puntos >= UMBRAL.tibia ? "tibia" : "fria";
  return { puntos, maximo, temperatura, camino, perfil: [respuestas.area, respuestas.nivel].filter(Boolean).join("-") };
}

/** Cada respuesta en texto, con el id de su pregunta: para que el equipo la lea sin traducir ids. */
export function respuestasEnTexto(respuestas: Record<string, string>, preguntas: Pregunta[]): Record<string, string> {
  return Object.fromEntries(
    preguntas.map((p) => {
      const valor = respuestas[p.id] ?? "";
      if (p.tipo === "abierta") return [p.id, valor];
      const ids = valor.split(SEPARADOR);
      return [p.id, p.opciones.filter((o) => ids.includes(o.id)).map((o) => o.texto).join(", ")];
    }),
  );
}

/** Pregunta y respuesta en texto, en orden. */
export function respuestasLegibles(respuestas: Record<string, string>, preguntas: Pregunta[]) {
  const texto = respuestasEnTexto(respuestas, preguntas);
  return preguntas.map((p) => ({ id: p.id, pregunta: p.titulo, respuesta: texto[p.id] }));
}
