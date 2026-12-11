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
  // Cada etiqueta lleva su ícono: vivo (punto que late), calendario o reloj de arena.
  etiquetas: [
    { texto: "En directo", icono: "vivo" },
    { texto: "18 y 19 de diciembre", icono: "calendario" },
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
  // Capturas reales (originales en «Paula Incardona/testimonios-originales»; registro en docs/testimonios.md).
  // Se publican tal cual, con fotos de perfil, usuarios y patentes desenfocados.
  // Cada columna del carrusel: una captura larga sola, o varias cortas apiladas para llenar el alto.
  columnas: [
    [
      { archivo: "t02-mar.webp", w: 760, h: 1105, alt: "Mensaje de una alumna con la foto de su balcón: hace 4 días vive frente al mar, su sueño se cumplió." },
    ],
    [
      { archivo: "t14-aumento.webp", w: 760, h: 228, alt: "Mensaje de una alumna: el viernes compró Magnética y hoy su jefa le comunicó un aumento." },
      { archivo: "t08-relaciones.webp", w: 760, h: 659, alt: "Mensaje de una alumna: en 2 meses cambió su manera de pensar y mejoraron muchísimo sus relaciones con su beba y su pareja." },
      { archivo: "t21-abundancia.webp", w: 760, h: 319, alt: "Mensaje de una alumna: terminó el ebook de 90 días de abundancia con 5 manifestaciones cumplidas." },
    ],
    [
      { archivo: "t06-soltar.webp", w: 760, h: 1207, alt: "Mensaje de una alumna: lo que más aprendió fue a soltar el control de las situaciones." },
    ],
    [
      { archivo: "t12-clientes.webp", w: 760, h: 479, alt: "Mensaje de una alumna: desde el primer día notó cambios, aumentaron sus clientes y sus ventas y su negocio explotó." },
      { archivo: "t13-pago.webp", w: 760, h: 245, alt: "Mensaje de una alumna: compró Magnética y le llegó un pago que no esperaba." },
      { archivo: "t20-jefa.webp", w: 760, h: 424, alt: "Mensaje de una alumna: su jefa le preguntó si estaba haciendo coaching porque se notaba el cambio en ella." },
    ],
    [
      { archivo: "t04-viajes.webp", w: 760, h: 1360, alt: "Mensaje de una alumna: este año viajó por 4 países y va a Brasil a ver a sus padres y su hermana después de 3 años y medio." },
    ],
    [
      { archivo: "t11-ebook.webp", w: 760, h: 277, alt: "Mensaje de una alumna: en el día 7 del ebook de Magnetismo se manifestó lo que pidió, 30 ventas diarias en su negocio digital." },
      { archivo: "t15-kiosco.webp", w: 760, h: 477, alt: "Mensaje de una alumna: vendió productos de su kiosco que tenía anclados hace un mes y casi hizo $100.000 en un día." },
      { archivo: "t22-misma.webp", w: 760, h: 419, alt: "Mensaje de una alumna: ya no es la misma que entró a MAG; hoy se mira, se acepta, se perdona y se ama." },
    ],
    [
      { archivo: "t03-deseo.webp", w: 760, h: 1379, alt: "Mensaje de una alumna con la foto de su auto: se cumplió su quinto deseo y aprendió a quererse y sentirse merecedora." },
    ],
    [
      { archivo: "t18-turnos.webp", w: 760, h: 390, alt: "Mensaje de una alumna maquilladora: entró en Magnética el lunes y hoy cerró 3 turnos." },
      { archivo: "t07-identidad.webp", w: 760, h: 440, alt: "Mensaje de una alumna: este año puede decir que sabe quién es y qué quiere." },
      { archivo: "t10-negocio.webp", w: 760, h: 302, alt: "Comentario de una alumna: dejó su trabajo de 14 años en una fábrica y hoy tiene su propio negocio." },
    ],
    [
      { archivo: "t05-ventas.webp", w: 760, h: 1378, alt: "Mensaje de una alumna terapeuta holística: en 2 días hizo $2 millones en sesiones, lo que antes hacía en un mes." },
    ],
    [
      { archivo: "t01-autito.webp", w: 760, h: 321, alt: "Mensaje de una alumna: tiene auto nuevo meditando en el merecimiento, sin un pedido concreto." },
      { archivo: "t16-sorteo.webp", w: 760, h: 236, alt: "Mensaje de una alumna: el día que compró Magnética vio la primera clase y ganó un sorteo por el día de la madre." },
      { archivo: "t17-ventas-caer.webp", w: 760, h: 303, alt: "Mensaje de una alumna: al terminar la última clase de Magnética empezaron a caer ventas una tras otra." },
      { archivo: "t19-deudas.webp", w: 760, h: 304, alt: "Testimonio de una alumna: empezó en MAG con $70.000 y manifestó vacaciones, arreglos y reparaciones, y quedó sin deudas." },
    ],
    [
      { archivo: "t09-espejo.webp", w: 760, h: 1192, alt: "Mensaje de una alumna: ahora se mira al espejo sin juzgarse, va al gimnasio y manifestó el dinero que necesitaba." },
    ],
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
  titulo: "Un regalo sorpresa",
  subtitulo: "solo para las que vengan en vivo",
  texto: "Lo revelo en el directo, solo para las que estén conectadas. No te voy a adelantar nada… pero créeme: vas a querer estar.",
  etiqueta: "No abrir hasta el 18",
  revela: "Se revela en vivo · 18 de diciembre",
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
  recorteTV: "Entrevista en televisión",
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
    { dato: "Incluye", valor: "2 encuentros en vivo · Grupo de WhatsApp con los avisos · Regalo sorpresa de Navidad" },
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
  botonBajada: "Ahí llega el link del directo",
  // Barra de avance: el registro queda «a medias» hasta que se une al grupo.
  progreso: { texto: "Tu registro: 50 %", falta: "Falta 1 paso" },
  // Link del grupo de WhatsApp del webinar.
  linkComunidad: "https://chat.whatsapp.com/LN2JFGtAJRiAQE2Ay4FxQN",
};
