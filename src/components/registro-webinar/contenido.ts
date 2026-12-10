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
  { pais: "Argentina", codigo: "ar", hora: "18:00" },
  { pais: "Chile", codigo: "cl", hora: "18:00" },
  { pais: "Colombia", codigo: "co", hora: "16:00" },
  { pais: "México", codigo: "mx", hora: "15:00" },
  { pais: "España", codigo: "es", hora: "22:00" },
] as const;

export const BOTON = "Quiero mi lugar gratis";

// ① Franja superior y menú
export const FRANJA = "Entrenamiento gratuito en vivo · 18 y 19 de diciembre · Lugares limitados";
export const MENU = { marca: "PAULA INCARDONA", boton: "Reservar mi lugar" };

// ② Encabezado
export const ENCABEZADO = {
  // Cada etiqueta lleva su ícono: vivo (punto que late), calendario, destello o reloj de arena.
  etiquetas: [
    { texto: "En directo", icono: "vivo" },
    { texto: "18 y 19 de diciembre", icono: "calendario" },
    { texto: "Con Paula Incardona", icono: "destello" },
    { texto: "Lugares limitados", icono: "reloj" },
  ] as const,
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
  subtitulo: "si llevas años intentando manifestar…",
  dolores: [
    "Hice vision boards, afirmaciones, rituales y listas de deseos… y mi vida sigue igual.",
    "Mientras más persigo lo que deseo, más se aleja.",
    "Quiero que llegue ya, y vivo con la urgencia en el cuerpo.",
    "Siento que siempre tengo que hacer algo más para merecerlo.",
    "Sé que tengo más potencial del que hoy refleja mi vida.",
  ],
  remate: "No es falta de técnicas. Es que todavía no renunciaste.",
};

// ④ La nueva forma de manifestar
export const NUEVA_FORMA = {
  antetitulo: "La nueva forma de manifestar",
  frase: "Lo que te frena no es la técnica que usas, es quién eres cuando la usas",
  conceptos: [
    {
      numero: "I",
      titulo: "Renunciar al control",
      texto: "Soltar el cómo y el cuándo. Cuando dejas de aferrarte a tu plan, la vida puede darte algo mejor.",
    },
    {
      numero: "II",
      titulo: "Renunciar a la urgencia",
      texto: "Quererlo ya es vivir desde la carencia. La calma es la señal de que confías en que llega.",
    },
    {
      numero: "III",
      titulo: "Renunciar a ganártelo",
      texto: "Dejar de ser la mujer que siempre tiene que hacer algo más para merecer. Recibes por ser quien eres.",
    },
  ],
  apunta: "Apunta esto:",
  fraseParaRecordar: "Para que te pasen cosas extraordinarias, primero tienes que ser la persona que las atrae.",
  diccionario: {
    palabra: "re·nun·ciar",
    tipo: "(v.)",
    definicion:
      "Soltar el control de cómo y cuándo tiene que llegar lo que deseas, para abrirte a recibir lo que la vida tiene preparado para ti, que siempre es más de lo que te animas a pedir.",
    firma: "— Paula Incardona",
  },
};

// ⑤ Temario
export const TEMARIO = {
  antetitulo: "Programa del entrenamiento",
  titulo: "Temario",
  bajada: "Primero lo que sueltas, después lo que encarnas.",
  dias: [
    {
      numero: "I",
      dia: "Día 1 · 18 de diciembre",
      titulo: "Renunciar",
      texto: "Descubres los archivos mentales que te alejan de lo que deseas y por qué todo lo que persigues se aleja.",
      bloques: [
        "Los 13 archivos de pobreza a los que tienes que renunciar",
        "Por qué todo lo que persigues se aleja",
        "Cómo soltar el control, la urgencia y las técnicas",
      ],
    },
    {
      numero: "II",
      dia: "Día 2 · 19 de diciembre",
      titulo: "Encarnar",
      texto: "Aprendes a encarnar la identidad que hace que el dinero, la salud y el amor lleguen a ti de forma natural.",
      bloques: [
        "Los 13 archivos de riqueza que vas a encarnar",
        "La identidad que manifiesta y sostiene lo que desea",
        "Cómo diseñar tu 2027 en relaciones, salud y dinero",
      ],
    },
  ],
};

// ⑥ Lo que te llevas
export const LO_QUE_TE_LLEVAS = {
  antetitulo: "Lo que te llevas",
  titulo: "Sales del entrenamiento con tres cosas que hoy no tienes",
  subtitulo: "no otra técnica, sino…",
  items: [
    {
      numero: "01",
      titulo: "Claridad sobre lo que te frena",
      texto: "Vas a saber qué archivos mentales soltar y por qué tu vida todavía no refleja todo tu potencial.",
    },
    {
      numero: "02",
      titulo: "Una nueva forma de manifestar",
      texto: "Sin vision boards, afirmaciones ni rituales: desde quién eres, no desde lo que haces.",
    },
    {
      numero: "03",
      titulo: "Tu 2027 con dirección",
      texto: "Las bases para diseñar tu año en relaciones, salud y dinero, y recibir incluso lo que nunca te animaste a pedir.",
    },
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
  si: {
    titulo: "Es para ti si…",
    items: [
      "Llevas años probando técnicas de manifestación y no ves los resultados que deseas.",
      "Sientes que tu vida todavía no refleja todo tu potencial.",
      "Quieres empezar el 2027 con resultados reales en relaciones, salud y dinero.",
    ],
  },
  no: {
    titulo: "No es para ti si…",
    items: [
      "Buscas una fórmula mágica o una técnica más para repetir.",
      "No estás dispuesta a soltar el control ni a mirar tus propios patrones.",
    ],
  },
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
    "A los 30 atravesé la etapa más oscura de mi vida. Ahí empezó mi camino en la espiritualidad.",
    "Durante 10 años practiqué y compartí todas las técnicas de manifestación que existen: vision boards, afirmaciones, rituales, listas de deseos.",
    "Hasta que entendí algo que me cambió la vida: la única manera de manifestar la vida de tus sueños es renunciar. Más de la mitad de lo que manifesté nunca estuvo en mi vision board. Hoy soy mentora de Manifestación Avanzada y fundadora de MAG, la academia donde ya se formaron más de 16.000 alumnas.",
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
    { dato: "Incluye", valor: "2 encuentros en vivo · Grupo de WhatsApp con los avisos · Bono de Navidad" },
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
