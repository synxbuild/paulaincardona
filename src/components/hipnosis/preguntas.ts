// The 14 questions of the personal hypnosis, in 5 steps. Used by the form (browser) and by the server action,
// which validates everything again. Source: the design document «formulario.md» (not in this repo).
// Texts that depend on how she wants to be addressed go as {femenino|masculino} (see src/lib/trato.ts).

export const VERSION_CONSENTIMIENTO = "2026-12-27";

export const PASOS = ["Vos", "Tu camino", "Tu deseo", "Tu lugar", "Cuidarte"] as const;

export const LARGO_MINIMO = 80;
export const LARGO_MAXIMO = 1000;
const LARGO_CORTO = 60;
const LARGO_OTRA = 40;
const MAXIMO_SENSACIONES = 3;
export const OTRA = "otra";
export const NINGUNA = "ninguna";
export const PRIORITARIA = "depresion";

export type Opcion = { id: string; texto: string; detalle?: string };

type Base = { id: CampoId; paso: number; titulo: string; ayuda?: string; opcional?: boolean };
export type Pregunta = Base &
  (
    | { tipo: "mail" | "corto"; ejemplo?: string }
    | { tipo: "largo"; minimo: number; ejemplo?: string }
    | { tipo: "unica" | "sensaciones" | "salud" | "consentimiento"; opciones: Opcion[] }
  );

export type CampoId =
  | "email"
  | "nombre"
  | "pronunciacion"
  | "trato"
  | "area"
  | "nivel"
  | "deseo"
  | "escena"
  | "soltar"
  | "sensacion"
  | "lugar"
  | "evitar"
  | "salud"
  | "consentimiento";

/** What the form holds while she answers. */
export type Valores = {
  email: string;
  nombre: string;
  pronunciacion: string;
  trato: "f" | "m" | "";
  area: string;
  nivel: string;
  deseo: string;
  escena: string;
  soltar: string;
  sensacion: string[];
  sensacionOtra: string;
  lugar: string;
  evitar: string;
  salud: string[];
  consentimiento: string[];
};

export const VACIO: Valores = {
  email: "",
  nombre: "",
  pronunciacion: "",
  trato: "",
  area: "",
  nivel: "",
  deseo: "",
  escena: "",
  soltar: "",
  sensacion: [],
  sensacionOtra: "",
  lugar: "",
  evitar: "",
  salud: [],
  consentimiento: [],
};

export const PREGUNTAS_HIPNOSIS: Pregunta[] = [
  { id: "email", paso: 0, tipo: "mail", titulo: "¿Con qué mail compraste la escuela?", ayuda: "Es el mail con el que te identificamos." },
  {
    id: "nombre",
    paso: 0,
    tipo: "corto",
    titulo: "¿Cómo querés que te nombre en tu hipnosis?",
    ayuda: "El nombre que te hace sentir en casa. Por ejemplo: «Caro», no «María Carolina».",
  },
  {
    id: "pronunciacion",
    paso: 0,
    tipo: "corto",
    opcional: true,
    titulo: "¿Cómo se pronuncia?",
    ayuda: "Solo si se puede decir de más de una forma. Escribilo como suena: «Yanet» para Janeth.",
  },
  {
    id: "trato",
    paso: 0,
    tipo: "unica",
    titulo: "¿Cómo querés que te hable?",
    opciones: [
      { id: "f", texto: "En femenino" },
      { id: "m", texto: "En masculino" },
    ],
  },
  {
    id: "area",
    paso: 1,
    tipo: "unica",
    titulo: "¿Qué parte de tu vida querés trabajar en esta hipnosis?",
    ayuda: "Elegí una sola: la que hoy más te llama.",
    opciones: [
      { id: "dinero", texto: "Dinero y vocación", detalle: "Lo que ganás, tu trabajo o tu proyecto" },
      { id: "amor", texto: "Amor y vínculos", detalle: "Tu pareja, tu familia y cómo te tratás a vos" },
      { id: "salud", texto: "Salud interna y externa", detalle: "Tu cabeza, tu energía y la forma en que te cuidás" },
    ],
  },
  {
    id: "nivel",
    paso: 1,
    tipo: "unica",
    titulo: "En eso que elegiste, ¿cuál se parece más a vos hoy?",
    ayuda: "No hay uno mejor que otro. Elegí el que te haga decir «sí, {esa|ese} soy».",
    opciones: [
      { id: "hacer", texto: "HACER", detalle: "Pruebo cosas, aprendo, anoto. Hago mucho y todavía no veo cambios" },
      { id: "sentir", texto: "SENTIR", detalle: "Hay días en que lo siento de verdad. Después algo pasa, me bajo y vuelvo a dudar" },
      { id: "ser", texto: "SER", detalle: "Ya lo logré alguna vez. Me cuesta sostenerlo y termino volviendo a lo de antes" },
    ],
  },
  {
    id: "deseo",
    paso: 2,
    tipo: "largo",
    minimo: LARGO_MINIMO,
    titulo: "Contame lo que querés manifestar como si ya hubiera pasado.",
    ayuda: "Empezá con «Hoy…» y contá qué cambió, qué hacés, con quién estás y qué te hace feliz de eso.",
    ejemplo: "Hoy vivo de mis clases. Elijo mis horarios, mis alumnas me recomiendan y digo mi precio {tranquila|tranquilo}.",
  },
  {
    id: "escena",
    paso: 2,
    tipo: "largo",
    minimo: LARGO_MINIMO,
    titulo: "Ahora elegí un momento de un día en esa vida. ¿Dónde estás y qué está pasando?",
    ayuda: "Contalo como una foto en movimiento: qué ves, qué escuchás, qué hay en tus manos, a qué huele, qué sentís en el cuerpo.",
    ejemplo: "Es martes a la mañana. Entra sol en mi cocina, huele a café, leo un mensaje, sonrío y se me aflojan los hombros.",
  },
  {
    id: "soltar",
    paso: 2,
    tipo: "largo",
    minimo: LARGO_MINIMO,
    titulo: "¿Qué sentís que hoy te frena y ya querés soltar? ¿Y qué querés que aparezca en su lugar?",
    ayuda: "Sin juzgarte. Contame en qué momento aparece y cómo te gustaría responder.",
    ejemplo: "Cuando tengo que cobrar, bajo el precio. Quiero decirlo y quedarme en silencio, {tranquila|tranquilo}.",
  },
  {
    id: "sensacion",
    paso: 2,
    tipo: "sensaciones",
    titulo: "Cuando termine tu hipnosis, ¿cómo te querés sentir?",
    ayuda: "Elegí hasta tres.",
    opciones: [
      { id: "paz", texto: "En paz" },
      { id: "segura", texto: "{Segura|Seguro}" },
      { id: "liviana", texto: "{Liviana|Liviano}" },
      { id: "energia", texto: "Con energía" },
      { id: "confiada", texto: "{Confiada|Confiado}" },
      { id: "merecedora", texto: "{Merecedora|Merecedor}" },
      { id: "acompanada", texto: "{Acompañada|Acompañado}" },
      { id: "claridad", texto: "Con claridad" },
      { id: OTRA, texto: "Otra" },
    ],
  },
  {
    id: "lugar",
    paso: 3,
    tipo: "largo",
    minimo: LARGO_MINIMO,
    titulo: "Pensá en un lugar donde tu cuerpo se relaja solo. ¿Cómo es?",
    ayuda: "Puede ser real, de tu infancia, de un viaje o inventado. Contame qué ves, qué se escucha, la temperatura, los olores y qué estás haciendo ahí.",
    ejemplo: "La galería de la casa de mi abuela, a la tardecita, con grillos, piso fresco y olor a jazmín.",
  },
  {
    id: "evitar",
    paso: 3,
    tipo: "largo",
    minimo: 0,
    opcional: true,
    titulo: "¿Hay algo que prefieras que no aparezca?",
    ayuda: "Miedos o imágenes que te incomodan: el agua, las alturas, los ascensores, los espacios cerrados, un animal, una persona, un tema. Con nombrarlo alcanza, no hace falta que me cuentes por qué.",
  },
  {
    id: "salud",
    paso: 4,
    tipo: "salud",
    titulo: "Para cuidarte, ¿alguna de estas situaciones es tuya, hoy o en el pasado?",
    ayuda: "Marcar una no te deja afuera: alguien del equipo lo mira con cuidado antes de preparar tu audio.",
    opciones: [
      { id: "epilepsia", texto: "Epilepsia o convulsiones" },
      { id: "psicosis", texto: "Esquizofrenia o algún episodio de psicosis" },
      { id: "trastorno", texto: "Trastorno disociativo, bipolar o de la personalidad" },
      { id: PRIORITARIA, texto: "Depresión severa o pensamientos de hacerme daño" },
      { id: "tratamiento", texto: "Estoy en tratamiento psicológico o psiquiátrico" },
      { id: "privado", texto: "Prefiero hablarlo en privado" },
      { id: NINGUNA, texto: "Ninguna de estas" },
    ],
  },
  {
    id: "consentimiento",
    paso: 4,
    tipo: "consentimiento",
    titulo: "Antes de enviar, leé y marcá.",
    ayuda: "Tus respuestas son privadas. Podés pedir verlas, corregirlas o borrarlas respondiendo el mensaje con el que te llegó este link.",
    opciones: [
      { id: "uso", texto: "Acepto que usen mis respuestas para escribir y preparar mi hipnosis." },
      { id: "salud", texto: "Acepto que guarden y revisen lo que marqué sobre mi salud, solo para cuidarme." },
      { id: "no-medico", texto: "Entiendo que no reemplaza a mi médico ni a mi terapeuta, y que no promete resultados." },
      { id: "no-manejar", texto: "No la voy a escuchar mientras manejo ni haciendo algo que necesite mi atención." },
      { id: "mayor", texto: "Soy mayor de 18 años." },
    ],
  },
];

export const AVISO_CRISIS =
  "Gracias por contármelo. No estás {sola|solo}. Si ahora sentís que podés hacerte daño, llamá a la línea de emergencias de tu país o pedile a alguien de confianza que te acompañe.";

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Spaces collapsed, so the browser and the server count the same. */
const limpio = (texto: unknown) => (typeof texto === "string" ? texto.replace(/\s+/g, " ").trim() : "");

export const largoDe = (texto: string) => limpio(texto).length;

/** What is missing in one question, or null if it is fine. */
export function errorDe(pregunta: Pregunta, valores: Valores): string | null {
  const id = pregunta.id;
  switch (pregunta.tipo) {
    case "mail":
      return EMAIL_VALIDO.test(limpio(valores[id])) ? null : "Revisá tu mail.";
    case "corto": {
      const largo = largoDe(String(valores[id]));
      if (largo > LARGO_CORTO) return `Usá hasta ${LARGO_CORTO} caracteres.`;
      return pregunta.opcional || largo >= 2 ? null : "Escribí tu nombre.";
    }
    case "largo": {
      const largo = largoDe(String(valores[id]));
      if (largo > LARGO_MAXIMO) return `Usá hasta ${LARGO_MAXIMO} caracteres.`;
      if (pregunta.opcional && largo === 0) return null;
      return largo >= pregunta.minimo ? null : `Contame un poco más: faltan ${pregunta.minimo - largo} caracteres.`;
    }
    case "unica":
      return pregunta.opciones.some((o) => o.id === valores[id]) ? null : "Elegí una opción.";
    case "sensaciones": {
      const elegidas = valores.sensacion;
      if (elegidas.length === 0) return "Elegí al menos una.";
      if (elegidas.length > MAXIMO_SENSACIONES) return "Elegí hasta tres.";
      if (elegidas.includes(OTRA) && largoDe(valores.sensacionOtra) < 2) return "Escribí cuál es la otra.";
      return largoDe(valores.sensacionOtra) > LARGO_OTRA ? `Usá hasta ${LARGO_OTRA} caracteres.` : null;
    }
    case "salud":
      return valores.salud.length > 0 ? null : "Marcá lo que corresponda, o «Ninguna de estas».";
    case "consentimiento":
      return pregunta.opciones.every((o) => valores.consentimiento.includes(o.id)) ? null : "Para enviar tenés que marcar las cinco.";
  }
}

/** Adds or removes an option, with the rules of that question: «Ninguna» goes alone, and at most three feelings. */
export function alternar(tipo: "sensaciones" | "salud" | "consentimiento", elegidas: string[], id: string): string[] {
  if (elegidas.includes(id)) return elegidas.filter((e) => e !== id);
  if (tipo === "salud") return id === NINGUNA ? [id] : [...elegidas.filter((e) => e !== NINGUNA), id];
  if (tipo === "sensaciones" && elegidas.length >= MAXIMO_SENSACIONES) return elegidas;
  return [...elegidas, id];
}

/**
 * What arrives from the browser, checked from scratch: only known fields, known options and bounded texts.
 * «falta» is the first question that does not pass.
 */
export function revisarEnvio(crudo: unknown): { ok: true; valores: Valores } | { ok: false; falta: CampoId; error: string } {
  const r = (crudo && typeof crudo === "object" ? crudo : {}) as Record<string, unknown>;
  const texto = (campo: string) => limpio(r[campo]).slice(0, LARGO_MAXIMO + 1);
  const lista = (campo: CampoId) => {
    const pregunta = PREGUNTAS_HIPNOSIS.find((p) => p.id === campo);
    const validas = pregunta && "opciones" in pregunta ? pregunta.opciones.map((o) => o.id) : [];
    const pedidas: unknown = r[campo];
    return Array.isArray(pedidas) ? validas.filter((id) => pedidas.includes(id)) : [];
  };
  const salud = lista("salud");
  const trato = texto("trato");
  const valores: Valores = {
    email: texto("email").toLowerCase().slice(0, 200),
    nombre: texto("nombre"),
    pronunciacion: texto("pronunciacion"),
    trato: trato === "f" || trato === "m" ? trato : "",
    area: texto("area"),
    nivel: texto("nivel"),
    deseo: texto("deseo"),
    escena: texto("escena"),
    soltar: texto("soltar"),
    sensacion: lista("sensacion"),
    sensacionOtra: texto("sensacionOtra"),
    lugar: texto("lugar"),
    evitar: texto("evitar"),
    // Anything marked besides «Ninguna» wins over it: better one review too many.
    salud: salud.length > 1 ? salud.filter((s) => s !== NINGUNA) : salud,
    consentimiento: lista("consentimiento"),
  };
  for (const pregunta of PREGUNTAS_HIPNOSIS) {
    const error = errorDe(pregunta, valores);
    if (error) return { ok: false, falta: pregunta.id, error };
  }
  if (!valores.sensacion.includes(OTRA)) valores.sensacionOtra = "";
  return { ok: true, valores };
}

export const pideRevision = (salud: string[]) => salud.some((s) => s !== NINGUNA);
