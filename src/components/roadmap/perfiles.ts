// Contenido del roadmap 2027: 9 perfiles = 3 áreas × 3 niveles (hacer, sentir, ser).
//
// Cada roadmap se arma solo con las respuestas del formulario, combinando estas piezas:
//  · PERFILES: lo propio de cada uno de los 9 (nombre, descripción, decisión, riesgo y mantra).
//  · AREAS: los archivos de pobreza y de riqueza, y las acciones de cada mes.
//  · NIVELES: cómo se vive ese nivel, el bucle, la práctica diaria y el foco de cada mes.
//  · INTENTOS, SIGUE y FALTA: frases que aparecen según lo que marcó la persona.
// Además, el roadmap cita textual lo que escribió en las preguntas abiertas.
//
// ⚠ BORRADOR: textos provisorios hasta tener el material de Paula. Lo que está entre [corchetes] es
// parte de su método y lo completa Paula. Al terminar, pasar BORRADOR a false (saca el aviso de la
// página y apaga /roadmap/muestra).
// Lo que cambia según a quién le hablamos va como {femenino|masculino} (ver src/lib/trato.ts).
// Nada de porcentajes, mediciones del cuerpo, precios ni promesas: solo lo que la persona respondió.

import { SEPARADOR } from "@/components/aplicar/preguntas";

export const BORRADOR = true;

export type AreaId = "dinero" | "amor" | "salud";
export type NivelId = "hacer" | "sentir" | "ser";
export type PerfilId = `${AreaId}-${NivelId}`;

type Archivo = { titulo: string; texto: string };
type Trio<T> = [T, T, T];

export type Perfil = {
  nombre: string;
  descripcion: string;
  /** La decisión que su vieja identidad no tomaría. */
  decision: string;
  /** Qué pasa en diciembre de 2027 si nada cambia. */
  riesgo: string;
  mantra: string;
};

export type Area = {
  nombre: string;
  /** Para usar en medio de una frase: «tu dinero». */
  enFrase: string;
  soltar: Archivo;
  encarnar: Archivo;
  /** Dos acciones para enero, febrero y marzo. */
  acciones: Trio<[string, string]>;
  /** Una aclaración debajo del plan, si el área la necesita. */
  nota?: string;
};

export type Nivel = {
  nombre: string;
  descripcion: string;
  vivis: Trio<string>;
  protege: string;
  cuesta: string;
  bucle: [string, string, string, string];
  vieja: string;
  nueva: string;
  /** Los tres momentos de la práctica. «pregunta» es lo que invita a escribir. */
  dia: Trio<{ momento: string; titulo: string; texto: string; pregunta: string }>;
  /** El foco de enero (hacer), febrero (sentir) y marzo (ser), y la acción que lo acompaña. */
  meses: Trio<{ foco: string; texto: string; accion: string }>;
};

export const MESES = [
  { mes: "Enero", etapa: "Incorporar" },
  { mes: "Febrero", etapa: "Cuestionar" },
  { mes: "Marzo", etapa: "Experimentar" },
] as const;

export const PERFILES: Record<PerfilId, Perfil> = {
  "dinero-hacer": {
    nombre: "{La|El} que hace todo por el dinero",
    descripcion:
      "Hiciste listas, afirmaciones y ejercicios de abundancia. Hacés mucho por el dinero, y el dinero no termina de llegar. No te falta esfuerzo: te falta sentir que ya es tuyo.",
    decision: "Dejar de sumar técnicas y tomar la decisión de dinero que venís postergando.",
    riesgo: "En diciembre vas a haber probado muchas técnicas más, y tu cuenta va a contar la misma historia.",
    mantra: "No tengo que hacer más para merecer más. El dinero viene a mí.",
  },
  "dinero-sentir": {
    nombre: "{La|El} de los meses buenos",
    descripcion:
      "Hay meses en los que te sentís abundante y todo fluye. Después algo pasa y volvés a la escasez. Tu trabajo en 2027 no es sentirte {rica|rico} un día: es que esa sensación se quede.",
    decision: "Sostener en el mes malo lo mismo que hacés en el mes bueno.",
    riesgo: "En diciembre vas a recordar un par de meses increíbles y vas a estar empezando otra vez.",
    mantra: "Mi abundancia no depende del mes. Es quien soy.",
  },
  "dinero-ser": {
    nombre: "{La|El} que ya rompió su techo",
    descripcion:
      "Ya ganaste lo que antes parecía imposible, y después volviste al número de siempre. Sabés que podés llegar. Lo que falta es que ese nivel se vuelva tu normal.",
    decision: "Subir un precio, un sueldo o un acuerdo al nivel de quien ya sos.",
    riesgo: "En diciembre vas a haber tocado otra vez tu mejor número, y vas a estar otra vez en el de siempre.",
    mantra: "Lo que logré es mi piso, no mi techo.",
  },
  "amor-hacer": {
    nombre: "{La|El} que hace todo para que {la|lo} elijan",
    descripcion:
      "Leíste, hiciste ejercicios y seguiste consejos. Hacés mucho para que el amor llegue o se quede. Lo que falta no es hacer más: es sentir que ya merecés ese amor.",
    decision: "Decir lo que necesitás sin explicarlo ni justificarlo.",
    riesgo: "En diciembre vas a entender perfecto tu historia y vas a seguir eligiendo lo mismo.",
    mantra: "No tengo que ganarme el amor. Ya soy alguien a quien se elige.",
  },
  "amor-sentir": {
    nombre: "{La|El} que siente todo, y se pierde",
    descripcion:
      "Sabés lo que merecés y lo sentís, hasta que alguien te importa. Ahí la emoción te arrastra y te corrés de vos. Lo tuyo no es sentir menos: es quedarte de tu lado mientras sentís.",
    decision: "Poner un límite real, con una persona real, esta misma semana.",
    riesgo: "En diciembre vas a estar volviendo a buscarte, como cada vez que alguien te importó.",
    mantra: "Puedo amar sin irme de mí.",
  },
  "amor-ser": {
    nombre: "{La|El} que ya se eligió",
    descripcion:
      "Aprendiste a elegirte y ya viviste vínculos a la altura de quien sos. Pero cuando aparece el miedo a perderlos, volvés a ser {la|el} de antes. Ahora se trata de quedarte.",
    decision: "Abrirte a un vínculo que acompañe {a la mujer|al hombre} que sos hoy, no {a la|al} de antes.",
    riesgo: "En diciembre vas a extrañar otro vínculo que empezó muy bien y no se sostuvo.",
    mantra: "Me elijo, y me abro a que me elijan igual.",
  },
  "salud-hacer": {
    nombre: "{La|El} que prueba todo para estar bien",
    descripcion:
      "Hiciste rutinas, meditaciones y planes que arrancan el lunes. Hacés mucho para estar bien, y el bienestar dura poco. No te falta otro método: te falta escucharte.",
    decision: "Elegir un solo hábito que te haga bien y sostenerlo tres meses, sin sumar otro.",
    riesgo: "En diciembre vas a haber empezado muchas rutinas más, con el mismo cansancio de hoy.",
    mantra: "Mi bienestar no empieza el lunes. Lo elijo hoy.",
  },
  "salud-sentir": {
    nombre: "{La|El} que se cuida cuando está bien",
    descripcion:
      "Hay semanas en las que te sentís con energía y todo se acomoda. Después viene un día difícil, y lo primero que soltás es a vos. Lo tuyo no es exigirte más: es no abandonarte cuando cuesta.",
    decision: "Cuidarte en el día difícil igual que te cuidás en el día bueno.",
    riesgo: "En diciembre vas a recordar un par de semanas muy buenas y vas a estar empezando otra vez.",
    mantra: "Me cuido también cuando me cuesta.",
  },
  "salud-ser": {
    nombre: "{La|El} que ya sabe lo que es estar bien",
    descripcion:
      "Ya viviste lo que es sentirte bien en tu cuerpo y en tu cabeza. El desafío ahora es otro: que sea tu forma de vivir, y no una etapa que después se pierde.",
    decision: "Defender tu descanso, tus horarios y tus límites como algo que no se negocia.",
    riesgo: "En diciembre vas a estar extrañando lo bien que te sentiste alguna vez.",
    mantra: "Estar bien es mi forma de vivir, no una etapa.",
  },
};

export const AREAS: Record<AreaId, Area> = {
  dinero: {
    nombre: "Dinero y vocación",
    enFrase: "tu dinero y tu vocación",
    soltar: { titulo: "Archivo 06 · Recepción", texto: "«Recibir genera culpa o deuda.»" },
    encarnar: { titulo: "Archivo 06 · Recepción", texto: "«Puedo recibir sin culpa ni necesidad de compensar.»" },
    acciones: [
      ["Escribí qué aprendiste sobre el dinero en tu infancia, y qué conclusión te quedó.", "Anotá durante una semana todo lo que entra y todo lo que sale."],
      ["Elegí una creencia sobre el dinero y preguntate si la comprobaste vos o la heredaste.", "Revisá un gasto, un precio o un acuerdo que hoy decidís desde el miedo."],
      ["Recibí algo (un pago, un regalo, una ayuda) sin compensarlo ni justificarlo.", "Compará tus números con los de enero y escribí qué cambió en vos."],
    ],
  },
  amor: {
    nombre: "Amor y vínculos",
    enFrase: "el amor",
    soltar: { titulo: "Archivo 02 · Merecimiento", texto: "«Tengo que demostrar mi valor para recibir.»" },
    encarnar: { titulo: "Archivo 02 · Merecimiento", texto: "«Mi valor no depende de lo que produzco.»" },
    acciones: [
      ["Escribí qué aprendiste sobre el amor en tu familia, y qué conclusión te quedó.", "Anotá en qué momentos decís que sí cuando querés decir que no."],
      ["Elegí una creencia sobre los vínculos y preguntate si es una verdad o una conclusión de tu historia.", "Pedí algo que normalmente resolvés {sola|solo}."],
      ["Poné un límite chico y sostenelo una semana.", "Tené la conversación que venís esquivando."],
    ],
  },
  salud: {
    nombre: "Salud interna y externa",
    enFrase: "tu salud",
    soltar: { titulo: "Archivo 05 · Esfuerzo", texto: "«Para tener más, tengo que sacrificarme más.»" },
    encarnar: { titulo: "Archivo 05 · Esfuerzo", texto: "«Puedo generar más valor sin sacrificar mi bienestar.»" },
    acciones: [
      ["Escribí qué aprendiste en tu casa sobre descansar y cuidarte, y qué conclusión te quedó.", "Anotá durante una semana qué te da energía y qué te la saca."],
      ["Fijate cómo te hablás cuando algo sale mal y preguntate: ¿es una verdad o una conclusión de mi historia?", "Revisá qué venís dejando «para cuando tenga tiempo»."],
      ["Reservá diez minutos por día que sean solo tuyos.", "Sacá ese turno que venís postergando."],
    ],
    nota: "Este plan acompaña tu proceso. No reemplaza a tu médico ni a tu terapeuta.",
  },
};

export const NIVELES: Record<NivelId, Nivel> = {
  hacer: {
    nombre: "Hacer",
    descripcion:
      "Aprendés, probás, anotás. Es el comienzo de todo, y también donde más {mujeres|personas} se quedan. Hacer sin sentir se vuelve una lista de tareas, y una lista no cambia quién sos.",
    vivis: [
      "Probás una técnica nueva cada vez que algo no sale.",
      "Ponés el foco en lo que querés tener, no en quién estás siendo.",
      "Sentís que si no hacés algo todo el tiempo, nada va a pasar.",
    ],
    protege: "Te da sensación de control: mientras hacés, sentís que avanzás.",
    cuesta: "Energía, tiempo y la confianza de que algo ya está en camino.",
    bucle: ["Querés que algo cambie", "Buscás qué hacer: una técnica, un curso, una rutina", "Lo hacés unos días y te sentís mejor", "No ves el resultado y buscás otra cosa"],
    vieja: "Manifiesta en automático y busca la técnica que falta",
    nueva: "Cuestiona su información y hace menos, con intención",
    dia: [
      { momento: "Al despertar", titulo: "Desde qué estado empezás", texto: "Antes de mirar el teléfono, preguntate: ¿voy a empezar el día desde la supervivencia o desde la creación?", pregunta: "¿Desde qué estado empezaste hoy?" },
      { momento: "Durante el día", titulo: "¿Verdad o conclusión?", texto: "Cuando sientas la urgencia de hacer algo más, frená y preguntate qué estás creyendo en ese momento.", pregunta: "¿Qué creencia apareció hoy?" },
      { momento: "Antes de dormir", titulo: "Una prueba nueva", texto: "Anotá una cosa que hiciste hoy desde la intención y no desde la urgencia.", pregunta: "¿Qué hiciste hoy desde la intención?" },
    ],
    meses: [
      { foco: "Nueva información, no nuevas técnicas", texto: "Dejás de sumar métodos y empezás a mirar desde qué información manifestás.", accion: "Leé tus 13 archivos y marcá los tres que más se activan en tu vida." },
      { foco: "¿Verdad o conclusión?", texto: "Cada vez que aparece la urgencia, revisás qué estás creyendo.", accion: "Cada vez que quieras sumar una técnica nueva, anotá qué archivo se activó." },
      { foco: "Menos hacer, más coherencia", texto: "Generás experiencias que le prueban a tu cerebro la nueva programación.", accion: "Elegí una sola práctica y hacela desde la intención, no desde la urgencia." },
    ],
  },
  sentir: {
    nombre: "Sentir",
    descripcion:
      "Ya hacés el trabajo y hay días en que lo sentís de verdad. Pero la emoción sube y baja, y cuando baja, volvés a dudar. Lo que te falta no es sentir más fuerte: es sentir más seguido.",
    vivis: [
      "Meditás y te sentís en paz, y una mala noticia te devuelve a la angustia.",
      "Tenés picos de confianza, pero tu día a día sigue siendo el de siempre.",
      "Sabés lo que querés sentir, pero no siempre llegás ahí.",
    ],
    protege: "Te deja esperar el momento ideal para sentirte bien antes de actuar.",
    cuesta: "Constancia: tu frecuencia depende de cómo te fue en el día.",
    bucle: ["Te conectás y sentís que ya es tuyo", "Pasa algo que te saca de ahí", "Volvés a sentir lo de siempre", "Esperás el próximo día bueno para volver a empezar"],
    vieja: "Visita la abundancia en sus días buenos",
    nueva: "La habita también en los días malos",
    dia: [
      { momento: "Al despertar", titulo: "Elegí tu estado", texto: "Antes de levantarte, elegí cómo querés habitar el día: con confianza, con presencia o con apertura.", pregunta: "¿Qué estado elegiste?" },
      { momento: "Durante el día", titulo: "Volvé a tu centro", texto: "Cuando algo te saque, respirá tres veces y preguntate: «¿Es una verdad o una conclusión de mi historia?».", pregunta: "¿Qué te sacó, y cómo volviste?" },
      { momento: "Antes de dormir", titulo: "Lo que habitaste", texto: "Anotá un momento del día en el que volviste a la confianza después de una preocupación.", pregunta: "¿Cuál fue ese momento?" },
    ],
    meses: [
      { foco: "Tu frecuencia, no tus picos", texto: "Identificás el estado al que volvés siempre, más allá de los días buenos.", accion: "Durante una semana, anotá a qué estado volvés cuando algo te saca." },
      { foco: "Lo que te saca", texto: "Revisás qué conclusión de tu historia se activa en los días malos.", accion: "Cada vez que algo te saque, preguntate: ¿es una verdad o una conclusión de mi historia?" },
      { foco: "Volver más rápido", texto: "Cada vez que volvés a la confianza, tu cerebro registra una prueba nueva.", accion: "Cuando algo te preocupe, respirá, buscá una opción concreta y volvé a confiar." },
    ],
  },
  ser: {
    nombre: "Ser",
    descripcion:
      "Ya tuviste resultados y sabés que funciona. Ahora el desafío es otro: que no dependa de un buen momento, sino que sea quien sos todos los días, también cuando la vida te prueba.",
    vivis: [
      "Ya manifestaste cosas que antes parecían imposibles.",
      "Lo que lográs te dura un tiempo, y después volvés a lo conocido.",
      "Cuando te va bien, aparece el miedo a perderlo.",
    ],
    protege: "Te deja volver a lo conocido, donde no hay nada que perder.",
    cuesta: "Lo que ya lograste: mantenerlo te pide más que conseguirlo.",
    bucle: ["Llegás a algo que soñabas", "Lo disfrutás un tiempo y bajás la guardia", "Aparece el miedo a perderlo", "Volvés a lo de siempre y empezás otra vez"],
    vieja: "Llega, y vuelve a lo conocido",
    nueva: "Sostiene lo que logra: ya es su normalidad",
    dia: [
      { momento: "Al despertar", titulo: "Desde quien ya sos", texto: "Empezá el día con una frase en presente sobre {la mujer|el hombre} que ya sos.", pregunta: "Escribí tu frase de hoy" },
      { momento: "Durante el día", titulo: "Una decisión de expansión", texto: "Tomá una decisión desde la creación, aunque lo conocido se sienta más seguro.", pregunta: "¿Qué decisión tomaste?" },
      { momento: "Antes de dormir", titulo: "Cuidar lo que llegó", texto: "Anotá algo que agradecés, y qué aprendiste hoy para sostenerlo.", pregunta: "¿Qué agradecés? ¿Y qué aprendiste para cuidarlo?" },
    ],
    meses: [
      { foco: "Lo que necesitás para sostenerlo", texto: "Pasás de conseguir a aprender a cuidar tu nueva realidad.", accion: "Escribí qué necesitarías aprender para cuidar lo que ya lograste." },
      { foco: "El miedo a perder", texto: "Revisás qué archivo se activa justo cuando te va bien.", accion: "Cuando aparezca el miedo a perderlo, anotá qué archivo se activó y cuestionalo." },
      { foco: "Ampliar tu capacidad", texto: "Lo que lograste deja de ser extraordinario y pasa a ser tu normalidad.", accion: "Hacé una cosa por semana desde la expansión, aunque lo conocido se sienta más seguro." },
    ],
  },
};

/** Lo que ya intentó, en una frase. */
export function fraseIntentos(intentos: string[]): string {
  if (intentos.includes("cursos") || intentos.includes("terapia")) {
    return "Ya invertiste en vos con cursos, terapia o mentorías: sabés lo que es comprometerte. Esta vez el foco no es aprender más, sino sostener lo que ya sabés.";
  }
  if (intentos.includes("gratis") || intentos.includes("libros")) {
    return "Hasta ahora aprendiste por tu cuenta, con libros y contenido gratis. Llegaste lejos {sola|solo}: lo que sigue es más fácil con un orden y con alguien al lado.";
  }
  return "Todavía no probaste nada, y eso tiene una ventaja: no hay nada que desaprender. Empezás de cero, con un orden claro.";
}

/** Abre la carta de Paula según hace cuánto la sigue. */
export const SIGUE: Record<string, string> = {
  "menos-3m": "Hace poco que me conocés, y ya te animaste a mirar esto. Gracias por la confianza.",
  "3m-1a": "Hace un tiempo que me seguís, y me encanta que hoy hayas dado este paso.",
  "mas-1a": "Hace más de un año que me acompañás, y eso para mí vale muchísimo.",
  alumna: "Ya caminamos {juntas|juntos}, y por eso este roadmap tiene otro sabor: sabés cómo trabajo.",
};

/** Lo que siente que necesita, antes del próximo paso. */
export const FALTA: Record<string, string> = {
  pasos: "Nos dijiste que necesitás saber exactamente qué hacer, paso a paso. Eso es justo lo que armamos {juntas|juntos}.",
  persona: "Nos dijiste que necesitás convertirte en la persona que ya lo tiene. De eso se trata el acompañamiento: de sostenerlo hasta que esa persona seas vos.",
  sosten: "Nos dijiste que necesitás constancia y alguien que te sostenga. Ahí es donde el acompañamiento hace la diferencia.",
  comunidad: "Nos dijiste que necesitás una comunidad en el mismo camino. No tenés que hacerlo {sola|solo}.",
  paula: "Nos dijiste que te gustaría un acompañamiento personalizado. Conversemos sobre cómo sería para vos.",
};

/** Lo que respondió, listo para el roadmap. Todo opcional: sin respuestas guardadas, el roadmap se ve igual. */
export type Respuestas = {
  deseo?: string;
  dolor?: string;
  diciembre?: string;
  intentos: string[];
  falta?: string;
  sigue?: string;
};

export function prepararRespuestas(guardadas: Record<string, string> | null | undefined): Respuestas {
  const r = guardadas ?? {};
  const lista = (id: string) => (r[id] ? r[id].split(SEPARADOR) : []);
  return {
    deseo: r.deseo || undefined,
    dolor: r.dolor || undefined,
    diciembre: r.diciembre || undefined,
    intentos: lista("intentos"),
    falta: Object.hasOwn(FALTA, r.falta ?? "") ? r.falta : undefined,
    sigue: Object.hasOwn(SIGUE, r.sigue ?? "") ? r.sigue : undefined,
  };
}

// Links de pruebas anteriores traen perfiles viejos («vinculos-sostener»): se llevan al más cercano.
const AREA_VIEJA: Record<string, AreaId> = { vinculos: "amor", proposito: "dinero" };
const NIVEL_VIEJO: Record<string, NivelId> = { infoxicacion: "hacer", entretenimiento: "sentir", sostener: "ser" };

export type Roadmap = { perfil: Perfil; area: Area; nivel: Nivel; areaId: AreaId; nivelId: NivelId };

/** Arma el roadmap de un perfil («dinero-hacer»). Null si no existe. */
export function armarRoadmap(id: string): Roadmap | null {
  const [a = "", n = ""] = id.split("-");
  const areaId = (AREA_VIEJA[a] ?? a) as AreaId;
  const nivelId = (NIVEL_VIEJO[n] ?? n) as NivelId;
  const perfilId = `${areaId}-${nivelId}`;
  if (!Object.hasOwn(PERFILES, perfilId)) return null;
  return { perfil: PERFILES[perfilId as PerfilId], area: AREAS[areaId], nivel: NIVELES[nivelId], areaId, nivelId };
}
