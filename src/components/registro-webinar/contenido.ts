// Todos los textos de la landing de registro al webinar.
// Lo que está entre [corchetes] todavía falta: en la página se ve resaltado en amarillo.
// Trato de «tú» en todo (público de toda Latinoamérica), no «vos».

export const EVENTO = {
  // Viernes 18 de diciembre, 18:00 de Argentina (UTC-3) = 21:00 UTC.
  inicioISO: "2026-12-18T21:00:00Z",
  fechas: "18 y 19 de diciembre",
  fechasLargas: "Viernes 18 y sábado 19 de diciembre",
};

export const HORARIOS = [
  { pais: "Argentina", hora: "18:00" },
  { pais: "Chile", hora: "18:00" },
  { pais: "Colombia", hora: "16:00" },
  { pais: "México", hora: "15:00" },
  { pais: "España", hora: "22:00" },
];

export const BOTON = "Quiero mi lugar gratis";

// ① Franja superior y menú
export const FRANJA = "Entrenamiento gratuito en vivo · 18 y 19 de diciembre · Lugares limitados";
export const MENU = { marca: "PAULA INCARDONA", boton: "Reservar mi lugar" };

// ② Encabezado
export const ENCABEZADO = {
  etiquetas: ["En directo", "18 y 19 de diciembre", "Con Paula Incardona", "Lugares limitados"],
  // El nombre va en dos partes: la chica arriba y la gigante abajo.
  nombreArriba: "Masterclass en",
  nombre: "Manifestación Avanzada",
  // El sello anterior («Entrenamiento Práctico · Manifestación Avanzada») repetía el nombre:
  // se usa el de la referencia visual.
  sello: "Entrenamiento oficial · MMXXVII",
  frase: "Manifiesta tu 2027 sin técnicas ni vision boards",
  promesa:
    "Diseña tu 2027 sin técnicas ni vision boards y conviértete en la mujer capaz de MANIFESTAR el mejor año de tu vida en relaciones, salud y dinero.",
  // Otras dos versiones de la promesa, por si se cambia:
  // «…y conviértete en la mujer capaz de MANIFESTAR todos tus deseos de una vez.»
  // «…y conviértete en la mujer capaz de MANIFESTAR todos tus deseos.»
  anotacionIzquierda: "Mi regalo de Navidad para ti",
  anotacionDerecha: "¡Gratis y en vivo!",
  mockup: "Mockup: workbook «2027 · Año de la cosecha» o pantalla del directo",
  tituloHorarios: "Hora del directo en tu país",
};

// ③ ¿Te suena?
export const TE_SUENA = {
  titulo: "¿Te suena?",
  subtitulo: "[Subtítulo manuscrito]",
  dolores: ["[Dolor 1]", "[Dolor 2]", "[Dolor 3]", "[Dolor 4]", "[Dolor 5]"],
  remate: "No es falta de [X]. Es [Y].",
};

// ④ La nueva forma de manifestar
export const NUEVA_FORMA = {
  antetitulo: "La nueva forma de manifestar",
  frase: "Lo que te frena no es [...], es [...]",
  conceptos: [
    { numero: "I", titulo: "[Concepto 1]", texto: "[Explicación breve]" },
    { numero: "II", titulo: "[Concepto 2]", texto: "[Explicación breve]" },
    { numero: "III", titulo: "[Concepto 3]", texto: "[Explicación breve]" },
  ],
  apunta: "Apunta esto:",
  fraseParaRecordar: "[Para que te pasen cosas maravillosas, primero tienes que ser...]",
  diccionario: {
    palabra: "re·nun·ciar",
    tipo: "(v.)",
    definicion:
      "[Definición propia de qué significa renunciar en la forma de manifestar de Paula]",
    firma: "— Paula Incardona",
  },
};

// ⑤ Temario
export const TEMARIO = {
  antetitulo: "Programa del entrenamiento",
  titulo: "Temario",
  bajada: "[Primero lo que sueltas, después lo que encarnas]",
  dias: [
    {
      numero: "I",
      dia: "Día 1 · 18 de diciembre",
      titulo: "Renunciar",
      texto: "[Qué se trabaja el día 1]",
      bloques: ["[Bloque 1]", "[Bloque 2]", "[Bloque 3]"],
    },
    {
      numero: "II",
      dia: "Día 2 · 19 de diciembre",
      titulo: "Encarnar",
      texto: "[Qué se trabaja el día 2]",
      bloques: ["[Bloque 1]", "[Bloque 2]", "[Bloque 3]"],
    },
  ],
};

// ⑥ Lo que te llevas
export const LO_QUE_TE_LLEVAS = {
  antetitulo: "Lo que te llevas",
  titulo: "Sales del entrenamiento con tres cosas que hoy no tienes",
  subtitulo: "no otra técnica, sino…",
  items: [
    { numero: "01", titulo: "[Resultado concreto]", texto: "[Una línea que lo baje a tierra]" },
    { numero: "02", titulo: "[Resultado concreto]", texto: "[Una línea que lo baje a tierra]" },
    { numero: "03", titulo: "[Resultado concreto]", texto: "[Una línea que lo baje a tierra]" },
  ],
};

// ⑦ Testimonios (solo testimonios reales, con permiso de la alumna)
export const TESTIMONIOS = {
  titulo: "+16.000 alumnas",
  subtitulo: "ya lo vivieron",
  items: [
    { texto: "[Testimonio real de 2 o 3 líneas]", nombre: "[Nombre]", foto: "Foto alumna 1" },
    { texto: "[Testimonio real de 2 o 3 líneas]", nombre: "[Nombre]", foto: "Foto alumna 2" },
    { texto: "[Testimonio real de 2 o 3 líneas]", nombre: "[Nombre]", foto: "Foto alumna 3" },
  ],
};

// ⑧ Para quién es
export const PARA_QUIEN = {
  si: { titulo: "Es para ti si…", items: ["[Sí 1]", "[Sí 2]", "[Sí 3]"] },
  no: { titulo: "No es para ti si…", items: ["[No 1]", "[No 2]"] },
};

// ⑨ Bono de Navidad
export const BONO = {
  antetitulo: "Bono de Navidad",
  titulo: "[Nombre del regalo]",
  subtitulo: "solo para las que vengan en vivo",
  texto: "[Qué es el regalo y por qué suma]",
  mockup: "Mockup del regalo",
};

// ⑩ Quién es Paula
export const PAULA = {
  antetitulo: "Tu mentora",
  titulo: "Paula Incardona",
  subtitulo: "y si no me conoces…",
  historia: [
    "[Historia breve: la etapa oscura a los 30]",
    "[10 años en la espiritualidad]",
    "[El año en que todo cambió]",
  ],
  numeros: [
    { valor: "388 mil", texto: "seguidoras" },
    { valor: "+16.000", texto: "alumnas" },
  ],
  foto: "Foto grande de Paula",
  recorteTV: "Recorte de la entrevista en TV",
};

// ⑪ Ficha de inscripción
export const FICHA = {
  subtitulo: "Tu lugar te espera",
  titulo: "Ficha de inscripción",
  filas: [
    { dato: "Fecha", valor: "Viernes 18 y sábado 19 de diciembre" },
    {
      dato: "Horario",
      valor: "Argentina y Chile 18:00 · Colombia 16:00 · México 15:00 · España 22:00",
    },
    { dato: "Formato", valor: "Entrenamiento en directo con Paula Incardona, online" },
    { dato: "Incluye", valor: "[Qué incluye 1] · [Qué incluye 2] · Bono de Navidad" },
    { dato: "Precio", valor: "Gratis" },
  ],
  pie: "Lugares limitados",
  sello: "Entrenamiento oficial · MMXXVII",
};

// ⑫ Página de gracias
export const GRACIAS = {
  antetitulo: "¡Listo, tu lugar está reservado!",
  titulo: "El entrenamiento no empieza el 18: empieza hoy",
  texto: "Haz esto ahora, así no te pierdes nada:",
  pasos: [
    {
      titulo: "Únete al grupo de WhatsApp",
      texto: "Ahí te vamos a mandar el link del directo y todos los avisos del entrenamiento.",
    },
    {
      titulo: "Revisa tu email",
      texto: "Te mandamos la confirmación. Si no la ves, búscala en Promociones o en Spam.",
    },
    {
      titulo: "Agéndalo",
      texto: "Viernes 18 y sábado 19 de diciembre · Argentina y Chile 18:00 · Colombia 16:00 · México 15:00 · España 22:00",
    },
  ],
  boton: "Unirme al grupo de WhatsApp",
  // Link del grupo de WhatsApp del webinar.
  linkComunidad: "https://chat.whatsapp.com/LN2JFGtAJRiAQE2Ay4FxQN",
};
