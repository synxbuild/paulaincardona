import type { NivelId } from "./perfiles";
import { Clave } from "./Graficos";

/**
 * Pieces of the roadmap built on the content of Paula's masterclass "Manifestá tu 2027"
 * (the three planes, the two dispositions, internal incoherence, emotional familiarity,
 * the 13 files and the method to update them). Texts in Paula's words; what had to be
 * adapted for love and health is marked BORRADOR.
 */

const ETIQUETA = "text-[11px] font-semibold uppercase tracking-[0.22em]";
type Trato = (t: string) => string;
type AreaClave = "dinero" | "amor" | "salud";
const areaDe = (area: string): AreaClave => (area === "amor" || area === "salud" ? area : "dinero");

/* ---------- 02 · The three planes of manifestation ---------- */

const PLANOS = [
  {
    circulo: "Espiritual",
    titulo: "El sentido",
    texto: "¿Para qué deseás crear esta realidad? ¿Nace del espíritu o del ego?",
    destino: "#nivel",
  },
  {
    circulo: "Mental",
    titulo: "La información",
    texto: "¿Qué hay dentro tuyo en relación con lo que querés vivir?",
    destino: "#protege",
  },
  {
    circulo: "Material",
    titulo: "La expresión",
    texto: "¿Cómo estás participando en construir lo que deseás?",
    destino: "#plan",
  },
];

export function TresPlanos({ deseo }: { deseo?: string }) {
  return (
    <>
      <div className="mt-6 space-y-5 text-[1.05rem] leading-relaxed text-texto">
        <p>
          Manifestar es el proceso por el que <strong className="font-semibold text-acento">lo intangible se vuelve tangible</strong>. Lo hacés todo el tiempo, con conciencia o sin
          ella. Y para hacerlo con conciencia, tres planos tienen que estar alineados: si uno se desalinea, aparece la incoherencia.
        </p>
        <p>
          {deseo ? (
            <>
              Lo que querés es claro: <span className="font-bajada text-[1.15rem] italic text-tinta">«{deseo}»</span>.{" "}
            </>
          ) : null}
          Este roadmap revisa tus tres planos, te muestra cuál se desalineó y el orden para volver a alinearlos.
        </p>
      </div>
      <ol className="mt-9 space-y-5">
        {PLANOS.map((p, i) => (
          <li key={p.circulo}>
            <a href={p.destino} className="group flex items-center gap-5">
              <span className="grid h-[5.5rem] w-[5.5rem] shrink-0 place-items-center rounded-full border-2 border-acento bg-[#fbfcfa] text-center shadow-[3px_3px_0_var(--color-cielo)]">
                <span>
                  <span className="block font-bajada text-lg italic leading-none text-acento">0{i + 1}</span>
                  <span className="mt-1 block text-[10.5px] font-semibold uppercase tracking-[0.08em] text-acento">{p.circulo}</span>
                </span>
              </span>
              <span>
                <span className="block font-display text-lg font-black leading-tight text-tinta group-hover:text-acento">{p.titulo}</span>
                <span className="mt-1 block leading-snug text-texto">{p.texto}</span>
              </span>
            </a>
          </li>
        ))}
      </ol>
      <p className="mt-8 text-center font-bajada text-lg italic text-acento">espíritu · mente · materia</p>
    </>
  );
}

/* ---------- 03 · Survival or creation ---------- */

const SUPERVIVENCIA = ["Miedo", "Necesidad de control", "Urgencia", "Escasez", "Rigidez", "Reacción", "Protección"];
const CREACION = ["Confianza", "Apertura", "Presencia", "Posibilidad", "Flexibilidad", "Intención", "Exploración"];
/** BORRADOR: where her level usually lives, on the line from survival to creation, and what that means for her. */
/** BORRADOR: five named points on the line from survival to creation, in the masterclass's words. */
const PUNTOS = [
  { nombre: "Modo supervivencia", nota: "miedo, urgencia y control" },
  { nombre: "Piloto automático", nota: "repetís lo heredado" },
  {
    nombre: "{Visitante|Visitante} de la abundancia",
    nota: "la sentís, pero no te quedás",
  },
  {
    nombre: "{Aprendiendo|Aprendiendo} a habitarla",
    nota: "llegás, y te cuesta sostener",
  },
  { nombre: "Modo creación", nota: "la habitás todos los días" },
];
const POSICION = [4, 27, 50, 73, 96];
const PUNTO: Record<NivelId, number> = { hacer: 1, sentir: 2, ser: 3 };

const DISPOSICION: Record<
  NivelId,
  {
    x: number;
    titulo: string;
    texto: string;
    supervivencia: string[];
    creacion: string[];
    entrenar: {
      titulo: string;
      porque: string;
      pasos: string[];
      senal: string;
    };
  }
> = {
  hacer: {
    x: 27,
    titulo: "Piloto automático",
    texto:
      "Manifestás en automático: repetís patrones que aprendiste sin elegirlos, y la mayor parte de tus días pasan cerca de la supervivencia. Hacés mucho, pero desde la urgencia y la necesidad de controlar el resultado. Cada técnica nueva es un intento de salir de ahí, y por eso cansa: la usás desde el mismo estado del que querés salir.",
    supervivencia: ["Urgencia", "Necesidad de control", "Reacción"],
    creacion: ["Presencia", "Intención"],
    entrenar: {
      titulo: "Hacer menos, desde la presencia",
      porque:
        "Mientras sigas sumando técnicas desde la urgencia, cada una refuerza el mensaje de que todavía no alcanza. El cambio no viene de hacer más, sino del estado desde el que hacés.",
      pasos: [
        "Elegí una sola práctica para las próximas semanas y soltá el resto.",
        "Antes de hacerla, preguntate: ¿desde qué estado lo estoy haciendo, urgencia o intención?",
        "Si notás urgencia, frená un minuto: respirá y nombrá qué querés sentir, no qué querés conseguir.",
      ],
      senal: "Hacés menos cosas y te cansan menos, aunque todavía no veas el resultado afuera.",
    },
  },
  sentir: {
    x: 50,
    titulo: "Visitante de la abundancia",
    texto:
      "Ya conocés la creación: tenés momentos de confianza y apertura, y a veces resultados. Pero cuando algo pasa, volvés a la supervivencia. Todavía visitás ese estado; no lo habitás. Tu frecuencia, el estado al que volvés, sigue siendo el de siempre.",
    supervivencia: ["Miedo", "Escasez", "Protección"],
    creacion: ["Confianza", "Apertura", "Flexibilidad"],
    entrenar: {
      titulo: "Volver más rápido",
      porque:
        "Ya sabés llegar a la confianza; lo que todavía no entrenaste es volver cuando algo te saca. Tu frecuencia no cambia por los días buenos, sino por lo rápido que volvés en los malos.",
      pasos: [
        "Cuando algo te preocupe, nombrá el archivo que se activó: ¿qué estoy creyendo ahora?",
        "Cuestionalo: ¿es una verdad o una conclusión de mi historia?",
        "Respirá, buscá una opción concreta y hacé una acción chica desde la confianza.",
      ],
      senal: "La angustia sigue apareciendo, pero dura horas en lugar de días.",
    },
  },
  ser: {
    x: 73,
    titulo: "Aprendiendo a habitarla",
    texto:
      "Buena parte de tus días ya los vivís desde la confianza, y tuviste resultados. Lo que te devuelve a la supervivencia no es la falta: es el miedo a perder lo que lograste. Ahí aparecen la rigidez y la necesidad de proteger.",
    supervivencia: ["Miedo", "Rigidez", "Protección"],
    creacion: ["Posibilidad", "Exploración"],
    entrenar: {
      titulo: "Sostener sin aferrarte",
      porque:
        "Ya llegaste a resultados; ahora el riesgo es cuidarlos desde el miedo. Cuando protegés lo que lograste con control y rigidez, volvés a la supervivencia y lo perdés de a poco.",
      pasos: [
        "Cuando aparezca el miedo a perder, preguntate qué necesitás aprender para cuidar esta nueva realidad.",
        "Hacé tu parte y soltá el control de cada resultado.",
        "Date permiso para explorar algo nuevo, aunque lo conocido se sienta más seguro.",
      ],
      senal: "Disfrutás lo que lograste sin vivir pendiente de perderlo.",
    },
  },
};
/** The same wish from lack or from expansion (masterclass, slide 17). */
const ENERGIA_DESEO: Record<AreaClave, [string, string]> = {
  dinero: ["Quiero dinero para demostrar mi valor.", "Quiero dinero para ampliar mis posibilidades."],
  amor: ["Quiero una pareja para dejar de sentirme {sola|solo}.", "Quiero una pareja para compartir mi vida."],
  salud: ["Quiero crecer porque mi vida no es suficiente.", "Quiero crecer porque amo la vida."],
};

export function Disposicion({ nivel, enTrato }: { nivel: NivelId; enTrato: Trato }) {
  const d = DISPOSICION[nivel];
  const lista = (items: string[], suyos: string[], color: string) => (
    <ul className="mt-2 space-y-1 text-[14px]">
      {items.map((s) => {
        const es = suyos.includes(s);
        return (
          <li key={s} className={es ? `font-semibold ${color}` : "text-gris"}>
            {s}
            {es && <span className="font-bajada text-[14px] font-normal italic"> · vos</span>}
          </li>
        );
      })}
    </ul>
  );
  return (
    <section className="mt-6">
      <p className="mx-auto max-w-[34rem] text-center leading-relaxed text-texto">
        Tu estado energético es la suma de tus pensamientos, tus emociones, tu cuerpo, tus intenciones y tu fe. Y ese estado se inclina hacia una de dos disposiciones:
      </p>
      <div className="relative mt-8 px-1">
        <div
          className="h-3 rounded-full"
          style={{
            background: "linear-gradient(90deg, var(--color-vino), #c98a4b 45%, var(--color-cielo) 75%, var(--color-acero))",
          }}
        />
        {PUNTOS.map((p, i) => {
          const es = i === PUNTO[nivel];
          return (
            <span key={p.nombre} className="absolute top-1.5 flex -translate-x-1/2 -translate-y-[0.95rem] flex-col items-center" style={{ left: `${POSICION[i]}%` }}>
              <span
                className={`grid place-items-center rounded-full border-[3px] border-[#fbfcfa] font-bajada italic leading-none text-crema shadow ${es ? "h-8 w-8 bg-acento text-base" : "h-6 w-6 bg-tinta/60 text-[12px]"}`}
              >
                {i + 1}
              </span>
              {es && <span className="mt-1 whitespace-nowrap font-bajada text-[14px] italic text-acento">estás acá</span>}
            </span>
          );
        })}
      </div>
      <div className="md:grid md:grid-cols-2 md:items-start md:gap-4">
        <ol className="tarjeta mt-12 overflow-hidden">
          {PUNTOS.map((p, i) => {
            const es = i === PUNTO[nivel];
            return (
              <li key={p.nombre} className={`flex items-baseline gap-3 border-b border-tinta/10 px-4 py-2 last:border-b-0 ${es ? "bg-acento/[0.09]" : ""}`}>
                <span className={`font-bajada text-lg italic ${es ? "text-acento" : "text-gris"}`}>{i + 1}</span>
                <span className={`font-display text-[15px] font-black ${es ? "text-acento" : "text-tinta"}`}>{enTrato(p.nombre)}</span>
                <span className={`ml-auto text-right text-[13px] leading-snug ${es ? "font-medium text-acento" : "text-gris"}`}>{p.nota}</span>
              </li>
            );
          })}
        </ol>
        <div className="tarjeta-activa mt-5 p-5 md:mt-12">
          <p className={`${ETIQUETA} text-acento`}>Tu punto hoy</p>
          <p className="mt-1.5 font-display text-lg font-black leading-tight text-tinta">{enTrato(d.titulo)}</p>
          <p className="font-bajada text-[1.05rem] italic text-acento">{PUNTOS[PUNTO[nivel]].nota}</p>
          <p className="mt-2 leading-relaxed text-texto">{enTrato(d.texto)}</p>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-4">
        <div className="tarjeta overflow-hidden !border-[var(--color-vino)]/60 p-4">
          <p className={`${ETIQUETA} text-[var(--color-vino)]`}>Supervivencia</p>
          {lista(SUPERVIVENCIA, d.supervivencia, "text-[var(--color-vino)]")}
        </div>
        <div className="tarjeta overflow-hidden !bg-[#eef3f9] p-4">
          <p className={`${ETIQUETA} text-tinta`}>Creación ✦</p>
          {lista(CREACION, d.creacion, "text-tinta")}
        </div>
      </div>
      <p className="mt-2 text-center font-bajada text-[15px] italic text-gris">en negrita, lo que más aparece en tus días y lo que te toca desarrollar</p>
      <div className="mt-6">
        <Clave etiqueta="Para llevarte">No se trata de vivir siempre en una energía positiva. Se trata de dejar de vivir siempre en una energía de supervivencia.</Clave>
      </div>
    </section>
  );
}

/** Sheet after the gauge: the energy behind her wish, and what her level has to train. */
export function Entrenar({ nivel, area, enTrato }: { nivel: NivelId; area: string; enTrato: Trato }) {
  const d = DISPOSICION[nivel];
  const [carencia, expansion] = ENERGIA_DESEO[areaDe(area)];
  return (
    <section className="mt-6">
      <p className="mx-auto max-w-[34rem] text-center leading-relaxed text-texto">Desde cada disposición, hasta el mismo deseo se vive distinto.</p>
      <div className="tarjeta mt-5 grid grid-cols-2 overflow-hidden text-[14px] leading-snug">
        <p className="bg-[var(--color-vino)]/[0.1] p-3">
          <span className={`${ETIQUETA} block !tracking-[0.12em] text-[var(--color-vino)]`}>Desde la carencia</span>
          <span className="mt-1 block text-texto">«{enTrato(carencia)}»</span>
        </p>
        <p className="border-l border-tinta/15 bg-cielo/45 p-3">
          <span className={`${ETIQUETA} block !tracking-[0.12em] text-tinta`}>Desde la expansión ✦</span>
          <span className="mt-1 block font-medium text-tinta">«{expansion}»</span>
        </p>
      </div>
      <p className="mt-3 text-center font-bajada text-lg italic text-acento">¿Desde qué energía estás deseando vos?</p>
      <div className="tarjeta-activa mt-8 overflow-hidden">
        <div className="border-b border-acento/25 bg-acento/[0.06] px-5 py-4">
          <p className={`${ETIQUETA} text-acento`}>Lo que te toca entrenar</p>
          <p className="mt-1 font-display text-xl font-black leading-tight text-tinta">{d.entrenar.titulo}</p>
        </div>
        <div className="px-5 py-4">
          <p className="leading-relaxed text-texto">{d.entrenar.porque}</p>
          <p className={`${ETIQUETA} mt-5 text-gris`}>Cómo entrenarlo</p>
          <ol className="mt-2 space-y-2.5">
            {d.entrenar.pasos.map((paso, i) => (
              <li key={paso} className="flex gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-acento font-bajada text-base italic text-crema">{i + 1}</span>
                <span className="pt-0.5 leading-snug text-texto">{paso}</span>
              </li>
            ))}
          </ol>
          <div className="mt-5 rounded-[8px] bg-cielo/40 px-4 py-3">
            <p className={`${ETIQUETA} text-tinta`}>Señal de que estás avanzando</p>
            <p className="mt-1 font-bajada text-[1.1rem] italic leading-snug text-tinta">{enTrato(d.entrenar.senal)}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 04 · Internal incoherence ---------- */

/** Paula's example for money; love and health are BORRADOR. */
const CAPAS_INCOHERENCIA: Record<
  AreaClave,
  {
    deseo: string;
    creencia: string;
    emocion: string;
    identidad: string;
    comportamiento: string;
  }
> = {
  dinero: {
    deseo: "Quiero ser {millonaria|millonario}.",
    creencia: "El dinero requiere sacrificio.",
    emocion: "Siento culpa al recibir.",
    identidad: "No me considero capaz de generar riqueza.",
    comportamiento: "Evito oportunidades de expansión.",
  },
  amor: {
    deseo: "Quiero un vínculo sano.",
    creencia: "Para que me quieran, tengo que ganármelo.",
    emocion: "Siento miedo a que me dejen.",
    identidad: "No me siento suficiente para que me elijan.",
    comportamiento: "Elijo vínculos que confirman lo que ya creo.",
  },
  salud: {
    deseo: "Quiero sentirme bien en mi cuerpo.",
    creencia: "Cuidarme es para cuando tenga tiempo.",
    emocion: "Siento culpa al descansar.",
    identidad: "No me considero una persona constante.",
    comportamiento: "Postergo lo que mi cuerpo me pide.",
  },
};
const FILAS = [
  { clave: "creencia", nombre: "Creencia" },
  { clave: "emocion", nombre: "Emoción" },
  { clave: "identidad", nombre: "Identidad" },
  { clave: "comportamiento", nombre: "Comportamiento" },
] as const;
/** BORRADOR: each layer brought in line with the wish, mostly in the masterclass's own phrases. */
const ALINEADAS: Record<AreaClave, Record<(typeof FILAS)[number]["clave"], string>> = {
  dinero: {
    creencia: "Puedo generar más valor sin sacrificar mi bienestar.",
    emocion: "Me permito recibir.",
    identidad: "Me reconozco capaz de generar valor.",
    comportamiento: "Me abro a nuevas posibilidades.",
  },
  amor: {
    creencia: "Mi valor no depende de lo que doy.",
    emocion: "Desarrollo confianza.",
    identidad: "Primero soy, luego construyo.",
    comportamiento: "Elijo vínculos alineados a quien soy.",
  },
  salud: {
    creencia: "Mi vida se construye con las decisiones del presente.",
    emocion: "Me permito descansar sin culpa.",
    identidad: "Transformo mi identidad y mis acciones.",
    comportamiento: "Escucho a mi cuerpo hoy, no algún día.",
  },
};

export function Incoherencia({ area, deseo, enTrato }: { area: string; deseo?: string; enTrato: Trato }) {
  const clave = areaDe(area);
  const capas = CAPAS_INCOHERENCIA[clave];
  const alineadas = ALINEADAS[clave];
  return (
    <section className="mt-6">
      <p className="mx-auto max-w-[34rem] text-center leading-relaxed text-texto">
        Por eso a veces deseás algo y no llega: tu deseo dice una cosa, y lo que creés, sentís, pensás de vos y hacés dice otra.
      </p>
      <div className="tarjeta mt-6 overflow-hidden">
        <div className="bg-[linear-gradient(135deg,#a12323,#721010)] px-5 py-4 text-crema">
          <p className={`${ETIQUETA} text-crema/80`}>Tu deseo</p>
          <p className="mt-1 font-bajada text-[1.25rem] italic leading-snug">«{deseo ?? enTrato(capas.deseo)}»</p>
        </div>
        <div className="grid grid-cols-2 border-b border-tinta/15 text-[10.5px] font-semibold uppercase tracking-[0.12em]">
          <p className="px-4 py-2 text-[var(--color-vino)]">✕ Hoy no coincide</p>
          <p className="border-l border-tinta/15 px-4 py-2 text-tinta">✦ Para que coincida</p>
        </div>
        <ul>
          {FILAS.map((f) => (
            <li key={f.clave} className="border-b border-tinta/12 last:border-b-0">
              <p className="px-4 pt-3">
                <span className="inline-block rounded-full bg-tinta px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-crema">{f.nombre}</span>
              </p>
              <div className="mt-2 grid grid-cols-2 text-[14px] leading-snug">
                <p className="bg-[var(--color-vino)]/[0.1] px-4 py-3 text-texto">«{enTrato(capas[f.clave])}»</p>
                <p className="border-l border-tinta/15 bg-cielo/45 px-4 py-3 font-medium text-tinta">«{enTrato(alineadas[f.clave])}»</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-6">
        <Clave etiqueta="Para llevarte">La transformación no empieza cuando cambiás lo que deseás. Empieza cuando cambiás la información interna desde la que lo deseás.</Clave>
      </div>
    </section>
  );
}

/* ---------- 05 · Emotional familiarity ---------- */

const ACOSTUMBRAR = ["vivir preocupada", "anticipar problemas", "sentir culpa al descansar", "desconfiar cuando todo sale bien"];
const PRACTICA: [string, string][] = [
  ["Anticipo pérdidas.", "Reconozco posibilidades."],
  ["Siento culpa al recibir.", "Me permito recibir."],
  ["Necesito controlar todo.", "Desarrollo confianza."],
  ["Creo que sacrificarme es indispensable.", "Aprendo a generar valor."],
  ["Espero que mi realidad cambie.", "Participo en su transformación."],
];

export function Familiaridad({ enTrato }: { enTrato: Trato }) {
  return (
    <section className="mt-6">
      <p className="text-center text-texto">Te podés acostumbrar a…</p>
      <ul className="mt-3 flex flex-wrap justify-center gap-2">
        {ACOSTUMBRAR.map((a) => (
          <li
            key={a}
            className="rounded-full border border-[var(--color-vino)]/50 bg-[var(--color-vino)]/[0.07] px-3.5 py-1.5 font-bajada text-[1.05rem] italic text-[var(--color-vino)]"
          >
            {enTrato(a.replace("preocupada", "{preocupada|preocupado}"))}
          </li>
        ))}
      </ul>
      <div className="tarjeta mt-8 overflow-hidden">
        <div className="grid grid-cols-2 bg-tinta/[0.08]">
          <p className={`${ETIQUETA} p-3 text-[var(--color-vino)]`}>Escasez</p>
          <p className={`${ETIQUETA} border-l border-tinta/20 p-3 text-tinta`}>Riqueza ✦</p>
        </div>
        {PRACTICA.map(([a, b]) => (
          <div key={a} className="grid grid-cols-2 border-t border-tinta/15 text-[14px] leading-snug">
            <p className="p-3 text-gris">{a}</p>
            <p className="border-l border-tinta/20 p-3 font-medium text-tinta">{b}</p>
          </div>
        ))}
      </div>
      <div className="mt-6">
        <Clave etiqueta="Para llevarte">El objetivo no es visitar la abundancia durante una meditación. Es aprender a habitarla todos los días.</Clave>
      </div>
    </section>
  );
}

/* ---------- 06 · Maybe… ---------- */

const QUIZAS: Record<AreaClave, string> = {
  dinero: "Tu deseo de riqueza no choca con tus capacidades, sino con lo que aprendiste que significaba ser {rica|rico}.",
  amor: "Tu deseo de amor no choca con tus capacidades, sino con lo que aprendiste que significaba amar y ser {amada|amado}.",
  salud: "Tu deseo de bienestar no choca con tu fuerza de voluntad, sino con lo que aprendiste que significaba cuidarte.",
};
const QUIZAS_FIJOS = [
  "Tu dificultad para recibir no es falta de merecimiento: aprendiste que todo lo bueno se compensaba con esfuerzo.",
  "Tu necesidad de controlar no es falta de fe: aprendiste que la seguridad dependía solo de vos.",
];
/** BORRADOR: the one that speaks most to her level. */
const QUIZAS_SUYO: Record<NivelId, number> = { hacer: 1, sentir: 0, ser: 2 };

export function Quizas({ area, nivel, enTrato }: { area: string; nivel: NivelId; enTrato: Trato }) {
  const items = [enTrato(QUIZAS[areaDe(area)]), ...QUIZAS_FIJOS];
  const suyo = QUIZAS_SUYO[nivel];
  return (
    <section className="mt-6">
      <p className="mx-auto max-w-[34rem] text-center text-[1.05rem] leading-relaxed text-texto">
        Quizás no te faltaron deseos, ambición, disciplina ni capacidad para manifestar. Quizás construiste una realidad nueva con{" "}
        <strong className="font-semibold text-acento">información de una realidad antigua</strong>.
      </p>
      <ul className="mt-8 space-y-3">
        {items.map((t, i) => (
          <li key={t} className={`p-4 ${i === suyo ? "rounded-[10px] border-2 border-acento bg-acento text-crema shadow-[4px_4px_0_var(--color-cielo)]" : "tarjeta text-texto"}`}>
            <p className={`${ETIQUETA} ${i === suyo ? "text-crema/80" : "text-acento"}`}>Quizás…{i === suyo ? " · el tuyo" : ""}</p>
            <p className="mt-1.5 leading-snug">{t}</p>
          </li>
        ))}
      </ul>
      <p className="mx-auto mt-10 max-w-[32rem] text-balance text-center font-display text-2xl font-black leading-tight">
        Eso que llamás <span className="text-acento">autosabotaje</span> a veces es una forma antigua de protegerte.
      </p>
      <p className="mt-3 text-center font-bajada text-lg italic text-acento">que ya no responde a la vida que querés</p>
      <div className="mt-8">
        <Clave etiqueta="Para llevarte">No alcanza con incorporar nuevos deseos si nunca cuestionás la información desde la que seguís funcionando.</Clave>
      </div>
    </section>
  );
}

/* ---------- 07 · The 13 files ---------- */

export const ARCHIVOS: { nombre: string; pobreza: string; riqueza: string }[] = [
  {
    nombre: "Identidad",
    pobreza: "Soy lo que tengo.",
    riqueza: "Primero soy, luego construyo.",
  },
  {
    nombre: "Merecimiento",
    pobreza: "Tengo que demostrar mi valor para recibir.",
    riqueza: "Mi valor no depende de lo que produzco.",
  },
  {
    nombre: "Disponibilidad",
    pobreza: "Los recursos y las oportunidades son limitados.",
    riqueza: "Existen posibilidades que todavía no conozco.",
  },
  {
    nombre: "Seguridad",
    pobreza: "Lo conocido es más seguro que lo nuevo.",
    riqueza: "Puedo aprender a sentirme {segura|seguro} en la expansión.",
  },
  {
    nombre: "Esfuerzo",
    pobreza: "Para tener más, tengo que sacrificarme más.",
    riqueza: "Puedo generar más valor sin sacrificar mi bienestar.",
  },
  {
    nombre: "Recepción",
    pobreza: "Recibir genera culpa o deuda.",
    riqueza: "Puedo recibir sin culpa ni necesidad de compensar.",
  },
  {
    nombre: "Responsabilidad",
    pobreza: "Mi realidad depende exclusivamente de factores externos.",
    riqueza: "Reconozco mi capacidad de transformar mi realidad.",
  },
  {
    nombre: "Ambición",
    pobreza: "Querer más es egoísta.",
    riqueza: "Puedo agradecer lo que tengo y desear expandirme.",
  },
  {
    nombre: "Dinero",
    pobreza: "El dinero es un recurso que debo perseguir y retener por miedo.",
    riqueza: "El dinero es un recurso que puedo generar, administrar y multiplicar.",
  },
  {
    nombre: "Tiempo",
    pobreza: "Algún día voy a vivir la vida que deseo.",
    riqueza: "Mi vida se construye con las decisiones del presente.",
  },
  {
    nombre: "Expansión",
    pobreza: "Crecer significa arriesgarme a perder lo que tengo.",
    riqueza: "Puedo crecer y desarrollar la capacidad de sostener más.",
  },
  {
    nombre: "Fe",
    pobreza: "Necesito controlar todo para que las cosas sucedan.",
    riqueza: "Hago mi parte y confío en Dios sin necesitar controlar cada resultado.",
  },
  {
    nombre: "Creación",
    pobreza: "Espero que mi realidad cambie para convertirme en otra persona.",
    riqueza: "Transformo mi identidad y mis acciones para construir una nueva realidad.",
  },
];
/** BORRADOR: her root file by area (index into ARCHIVOS). Must match the area's soltar/encarnar in perfiles.ts. */
export const RAIZ_ARCHIVO: Record<AreaClave, number> = {
  dinero: 5,
  amor: 1,
  salud: 4,
};
export const raizDe = (area: string) => RAIZ_ARCHIVO[areaDe(area)];

export function TreceArchivos({ area, enTrato }: { area: string; enTrato: Trato }) {
  const raiz = raizDe(area);
  return (
    <section className="mt-6">
      <p className="mx-auto max-w-[34rem] text-center leading-relaxed text-texto">
        Los archivos son creencias, experiencias, memorias emocionales y patrones que aprendiste sin elegirlos, y que hoy condicionan cómo interpretás, vivís y construís tu
        realidad.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3 text-center">
        <p className={`${ETIQUETA} rounded-[8px] bg-[var(--color-vino)] py-2 text-crema`}>Parte 1 · Deconstruir</p>
        <p className={`${ETIQUETA} rounded-[8px] bg-tinta py-2 text-crema`}>Parte 2 · Reconstruir</p>
      </div>
      <ol className="tarjeta mt-4 overflow-hidden px-2 md:grid md:grid-cols-2 md:gap-x-4">
        {ARCHIVOS.map((a, i) => (
          <li
            key={a.nombre}
            className={`border-b border-tinta/15 px-2 py-2.5 last:border-b-0 md:py-2 md:[&:nth-last-child(2)]:border-b-0 ${i === raiz ? "-mx-2 border-l-4 border-l-acento bg-acento/[0.1] px-3" : ""}`}
          >
            <p className="flex items-baseline gap-2">
              <span className="font-bajada text-base italic text-acento">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-display text-[15px] font-black text-tinta">{a.nombre}</span>
              {i === raiz && <span className="ml-auto font-bajada text-[15px] italic text-acento">← tu archivo raíz</span>}
            </p>
            <p className="mt-0.5 text-[13.5px] leading-snug text-gris">
              <span aria-hidden className="text-[var(--color-vino)]">
                ✕{" "}
              </span>
              {a.pobreza}
            </p>
            <p className="text-[13.5px] font-medium leading-snug text-tinta">
              <span aria-hidden className="text-acento">
                ✦{" "}
              </span>
              {enTrato(a.riqueza)}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------- 04 · The filter: the same opportunity, threat or possibility ---------- */

/** BORRADOR: the situations by area, and the file (index into ARCHIVOS) that colors each one. */
const OPORTUNIDADES: Record<AreaClave, [string, number][]> = {
  dinero: [
    ["Recibir dinero sin sentir culpa", 5],
    ["Gastar en vos", 1],
    ["Probar algo nuevo para ganar más", 3],
    ["Que te vaya mejor que a tu familia", 10],
  ],
  amor: [
    ["Mostrarte como sos", 1],
    ["Poner un límite", 3],
    ["Pedir lo que querés", 7],
    ["Recibir sin dar algo a cambio", 5],
  ],
  salud: [
    ["Descansar sin culpa", 4],
    ["Elegirte antes que la agenda", 9],
    ["Sostener un hábito", 12],
    ["Pedir ayuda", 11],
  ],
};

export function Filtro({ area, enTrato }: { area: string; enTrato: Trato }) {
  const raiz = raizDe(area);
  return (
    <section className="mt-6">
      <p className="mx-auto max-w-[34rem] text-center leading-relaxed text-texto">
        Lo que concluiste de tu historia se vuelve un filtro con el que mirás cada oportunidad. Según el archivo que se active, la vivís como una amenaza o como una posibilidad.
      </p>
      <ul className="mt-6 space-y-4">
        {OPORTUNIDADES[areaDe(area)].map(([situacion, n]) => {
          const a = ARCHIVOS[n];
          return (
            <li key={situacion} className={`overflow-hidden ${n === raiz ? "tarjeta-activa" : "tarjeta"}`}>
              <div className="border-b border-tinta/15 px-4 py-2.5">
                <p className="font-display font-black leading-tight text-tinta">{situacion}</p>
                <p className="mt-0.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-gris">
                  Archivo {String(n + 1).padStart(2, "0")} · {a.nombre}
                  {n === raiz && <span className="ml-2 font-bajada text-[14px] normal-case italic tracking-normal text-acento">← tu archivo raíz</span>}
                </p>
              </div>
              <div className="grid grid-cols-2 text-[14px] leading-snug">
                <p className="bg-[var(--color-vino)]/[0.1] p-3">
                  <span className={`${ETIQUETA} block !tracking-[0.12em] text-[var(--color-vino)]`}>Amenaza</span>
                  <span className="mt-1 block text-texto">«{a.pobreza}»</span>
                </p>
                <p className="border-l border-tinta/15 bg-cielo/45 p-3">
                  <span className={`${ETIQUETA} block !tracking-[0.12em] text-tinta`}>Posibilidad ✦</span>
                  <span className="mt-1 block font-medium text-tinta">«{enTrato(a.riqueza)}»</span>
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- 08 and 10 · How a file is updated ---------- */

const METODO = [
  {
    nombre: "Identificar",
    texto: "¿Qué archivo se activa y qué programación aparece?",
  },
  {
    nombre: "Cuestionar",
    texto: "¿Es una verdad o una conclusión de mi historia?",
  },
  { nombre: "Incorporar", texto: "Elegir la nueva programación." },
  { nombre: "Experimentar", texto: "Hacer la acción de reconstrucción." },
  { nombre: "Repetir", texto: "La repetición fortalece el nuevo aprendizaje." },
];

export function Metodo({ area }: { area: string }) {
  const archivo = ARCHIVOS[raizDe(area)];
  return (
    <section className="mt-6">
      <h3 className="text-center font-display text-xl font-black leading-tight">
        Cómo se actualiza <span className="text-acento">un archivo</span>
      </h3>
      <p className="mt-2 text-center font-bajada text-lg italic text-texto">Empezá por tu archivo raíz: {archivo.nombre}</p>
      <ol className="relative mt-6 space-y-4">
        <span aria-hidden className="absolute bottom-4 left-[1.1rem] top-4 border-l border-dashed border-acento/50" />
        {METODO.map((m, i) => (
          <li key={m.nombre} className="relative flex items-start gap-4">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-[1.5px] border-acento bg-papel font-bajada text-lg italic text-acento">{i + 1}</span>
            <span className="pt-1">
              <span className="block font-display font-black text-tinta">{m.nombre}</span>
              <span className="block leading-snug text-texto">{m.texto}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mx-auto mt-8 max-w-[30rem] text-balance text-center font-display text-xl font-black leading-tight">
        No se trata solo de pensar distinto. <span className="text-acento">Se trata de vivir distinto.</span>
      </p>
    </section>
  );
}

/* ---------- 11 · First and second order ---------- */

export function Ordenes() {
  return (
    <section className="mt-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="tarjeta p-5">
          <p className={`${ETIQUETA} text-gris`}>Primer orden</p>
          <p className="mt-2 font-display text-xl font-black text-tinta">Transformar lo que tengo.</p>
          <p className="mt-2 leading-snug text-texto">Foco en el resultado externo: dinero, casa, pareja, negocio, viajes, reconocimiento.</p>
        </div>
        <div className="tarjeta-activa p-5">
          <p className={`${ETIQUETA} text-acento`}>Segundo orden ✦</p>
          <p className="mt-2 font-display text-xl font-black text-acento">Transformar quién soy.</p>
          <p className="mt-2 leading-snug text-texto">Foco en la identidad y las capacidades que crean y sostienen esos resultados.</p>
        </div>
      </div>
      <p className="mx-auto mt-6 max-w-[34rem] text-center leading-relaxed text-texto">
        No se puede transformar lo de afuera sin haber transformado lo de adentro. Por eso hay quien recibe una herencia, un negocio o un premio y lo pierde: llegó a su vida antes
        de que pudiera sostenerlo.
      </p>
    </section>
  );
}

/* ---------- 13 · Her wish for you ---------- */

const DESEOS = [
  "Que la abundancia deje de ser una emoción de meditación.",
  "Que el merecimiento deje de ser una afirmación que te repetís.",
  "Que la fe deje de ser un recurso para cuando tenés miedo.",
  "Que la riqueza deje de ser algo extraordinario.",
];

export function MiDeseo() {
  return (
    <section className="tarjeta mt-8 p-5">
      <p className={`${ETIQUETA} text-acento`}>Mi deseo para vos</p>
      <ul className="mt-3 space-y-2 font-bajada text-[1.15rem] italic leading-snug text-tinta">
        {DESEOS.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
    </section>
  );
}
