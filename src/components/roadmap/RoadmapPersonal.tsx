import { ArrowDown } from "lucide-react";
import { salir } from "@/app/roadmap/acciones";
import { FOTOS } from "@/components/registro-webinar/fotos";
import { BotonDestino } from "@/components/aplicar/BotonDestino";
import { DESTINO, linkDestino } from "@/components/aplicar/contenido";
import { Antetitulo, Bajada, Destellos, FasesLunares, Logo, Manuscrita, Polaroid, Texto } from "@/components/registro-webinar/ui";
import type { DatosRoadmap } from "@/lib/roadmap-token";
import { conTrato } from "@/lib/trato";
import { Archivos } from "./Archivos";
import { BarraCapitulos } from "./BarraCapitulos";
import { BotonGuardar } from "./BotonGuardar";
import { Bucle } from "./Bucle";
import { Compromiso } from "./Compromiso";
import { Curvas } from "./Curvas";
import { AlAlcance, Estrella5, Cabecera, Clave, Frecuencia, Lista, Puente, TresCapas } from "./Graficos";
import { Disposicion, Entrenar, Familiaridad, Filtro, Incoherencia, Metodo, MiDeseo, Ordenes, Quizas, TreceArchivos, TresPlanos } from "./Masterclass";
import { Hoja } from "./Hoja";
import { PlanTresMeses } from "./PlanTresMeses";
import { PracticaDiaria } from "./PracticaDiaria";
import { CIERRE, PORTADA } from "./secciones";
import { CAPITULOS, PAGINA as TEXTOS, PILARES, PROXIMO_PASO, personalizar, recortar } from "./contenido";
import { BORRADOR, FALTA, MESES, SIGUE, fraseIntentos, type Respuestas, type Roadmap } from "./perfiles";

const ETIQUETA = "text-xs font-semibold uppercase tracking-[0.2em]";

/** The automatic manifestation loop, as Paula explains it in the masterclass. */
const BUCLE_AUTOMATICO = [
  "Atención selectiva: ves lo que tu mente ya está buscando.",
  "Sesgo de confirmación: tu cerebro junta pruebas de lo que ya creés.",
  "Profecía autocumplida: pasa lo que estabas {preparada|preparado} para ver. «Viste que tenía razón».",
  "Decisiones: actuás desde esa conclusión, y el ciclo vuelve a empezar.",
] as const;
/** The closing wish of the masterclass. */
const MANTRA = "Que todo lo que alguna vez consideraste un sueño empiece a formar parte de tu normalidad";

/**
 * The personal roadmap. Every section is a strip on screen and a sheet in the PDF: what she told us
 * (in her own words), her diagnosis and level, the loop, the files, the plan, the decision, the daily
 * practice, the two ways, the mantra, the letter and the next step.
 * Without saved answers it still shows: the quotes are left out.
 *
 * Read mostly on phones: a bar at the bottom moves between sections, and several of them respond to
 * touch. Whatever is closed or covered on screen shows in full in the PDF.
 */
export function RoadmapPersonal({
  datos,
  roadmap,
  respuestas,
  diario = null,
}: {
  datos: DatosRoadmap;
  roadmap: Roadmap;
  respuestas: Respuestas;
  /** What she wrote in the daily practice; null if there is none to read. */
  diario?: Record<string, string> | null;
}) {
  const trato = datos.trato ?? "f";
  const enTrato = <T,>(textos: T) => conTrato(textos, trato);
  const { perfil, area, nivel } = enTrato(roadmap);
  const { nivelId, areaId } = roadmap;
  const PAGINA = enTrato(TEXTOS);
  const completo = datos.nombre;
  const nombre = completo.split(/\s+/)[0];
  const t = (texto: string) => personalizar(texto, { nombre, area: area.enFrase, nivel: nivel.nombre.toLowerCase() });

  const paso = enTrato(PROXIMO_PASO[datos.camino]);
  const destino = DESTINO[datos.camino];
  const link = linkDestino(destino, completo, datos.codigo, "roadmap");
  const meses = MESES.map((m, i) => ({
    ...m,
    foco: nivel.meses[i].foco,
    texto: nivel.meses[i].texto,
    acciones: [nivel.meses[i].accion, ...area.acciones[i]],
  }));
  const { deseo, dolor, diciembre, intentos, falta, sigue } = respuestas;
  const contaste = Boolean(deseo || dolor);

  // Sections are numbered in the order they show, so the numbers never skip.
  const orden = ["contaste", "capas", "nivel", "energia", "entrenar", "protege", "filtro", "bucle", "familiaridad", "volver", "archivos", "raiz", "plan", "decision", "dia", "futuro", "orden", "mantra", "carta", "siguiente"];
  const numero = (id: string) => String(orden.indexOf(id) + 1).padStart(2, "0");
  const capitulos = orden.map((id) => ({ id, numero: numero(id), titulo: enTrato(CAPITULOS[id]) }));

  return (
    <>
      {BORRADOR && <p className="bg-amber-200 px-4 py-2 text-center text-xs font-semibold text-tinta print:hidden">{PAGINA.aviso}</p>}

      <main>
        {/* Cover */}
        <Hoja nombre={completo} id={PORTADA}>
          <div className="-mt-6 md:-mt-10 print:mt-0">
            <Logo />
          </div>
          <div className="mt-8 text-center print:mt-[8mm]">
            <Antetitulo>{PAGINA.portada.antetitulo}</Antetitulo>
            <h1 className="mt-3 font-display text-[2.2rem] font-black leading-[0.98] tracking-[-0.03em] [text-shadow:3px_3px_0_var(--color-cielo)] sm:text-[2.8rem]">
              {PAGINA.portada.titulo}
            </h1>
            <p className="mt-3 font-bajada text-xl italic text-texto">
              para <span className="font-semibold text-acento">{completo}</span>
            </p>
          </div>
          {/* A collage like the landing's vision board, centered: Paula pinned, a post-it and the cut-out year. */}
          <div className="relative mx-auto mt-7 h-[21rem] w-full max-w-[21rem]">
            <Polaroid foto={FOTOS.mar} sizes="8rem" posicion="50% 30%" className="absolute left-0 top-10 w-[7.5rem] -rotate-[8deg]" />
            <Polaroid foto={FOTOS.retrato} sizes="14rem" posicion="50% 18%" cargarYa className="absolute left-1/2 top-0 z-10 w-[12.5rem] -translate-x-[38%] rotate-[3deg]" />
            <div className="absolute bottom-14 left-0 z-20 w-[8rem] -rotate-[6deg] bg-[#f7d98a] px-3.5 pb-4 pt-5 shadow-[0_10px_20px_-10px_rgba(28,36,48,.5)]">
              <span aria-hidden className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#e25c5c,#721010)] shadow-[0_2px_3px_rgba(0,0,0,.35)]" />
              <p className="font-bajada text-[1.15rem] font-semibold italic leading-tight text-tinta">{PAGINA.portada.postit}</p>
            </div>
            <div aria-hidden className="absolute bottom-0 left-1/2 z-20 flex -translate-x-1/2 items-end gap-1.5">
              <span className="rotate-[-6deg] bg-tinta px-2.5 py-1 font-display text-[2.4rem] font-black leading-none text-crema">2</span>
              <span className="rotate-[4deg] bg-[#fbfcfa] px-2.5 py-1 font-bajada text-[2.4rem] font-semibold italic leading-none text-tinta shadow">0</span>
              <span className="rotate-[-3deg] bg-cielo px-2.5 py-1 font-display text-[2.4rem] font-black leading-none text-tinta">2</span>
              <span className="rotate-[7deg] bg-acento px-2.5 py-1 font-bajada text-[2.4rem] font-semibold italic leading-none text-crema">7</span>
            </div>
            <Destellos className="-right-3 bottom-16 z-20 scale-75" />
          </div>
          <Bajada className="mx-auto mt-7 max-w-xs text-balance text-center !text-lg text-texto">{PAGINA.portada.bajada}</Bajada>
          <p className="mt-4 text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-gris">
            {PAGINA.portada.fecha.mes} {PAGINA.portada.fecha.anio}
          </p>
          <FasesLunares className="mt-8 text-acero" />
        </Hoja>

        {/* 01 · What we read in her: her words, her pattern, and the reading key */}
        <Hoja nombre={completo} id="contaste">
          <Cabecera numero={numero("contaste")} antetitulo={PAGINA.contaste.antetitulo} titulo={`${nombre}, *esto es lo que leímos en vos*`} />
          <div className="mt-7">
            <Clave etiqueta={PAGINA.diagnostico.instruccionTitulo}>{PAGINA.diagnostico.instruccion}</Clave>
          </div>
          <div className="mt-8 space-y-5 text-[1.05rem] leading-relaxed text-texto">
            {contaste ? (
              <>
                {deseo && (
                  <p>
                    {PAGINA.contaste.lectura.deseo} <span className="font-bajada text-[1.2rem] italic text-tinta">«{recortar(deseo, 240)}»</span>
                  </p>
                )}
                {dolor && (
                  <p>
                    {PAGINA.contaste.lectura.dolor} <strong className="font-medium text-acento">«{recortar(dolor, 240).replace(/[.\s]+$/, "")}»</strong>. {PAGINA.contaste.lectura.freno}
                  </p>
                )}
              </>
            ) : (
              <p>{t(PAGINA.contaste.sinRespuestas)}</p>
            )}
            <p>
              {PAGINA.contaste.lectura.patron} <strong className="font-semibold text-tinta">{perfil.nombre}</strong>. {perfil.descripcion}
            </p>
            {intentos.length > 0 && <p>{enTrato(fraseIntentos(intentos))}</p>}
          </div>
          <span aria-hidden className="mx-auto mt-10 block h-0.5 w-16 bg-acento" />
          <p className="mx-auto mt-8 max-w-[32rem] text-balance text-center font-display text-[1.7rem] font-black leading-tight md:text-3xl">
            {PAGINA.diagnostico.remate[0]} <span className="text-acento">{PAGINA.diagnostico.remate[1]}</span>
          </p>
        </Hoja>

        {/* 02 · The three planes of manifestation (masterclass) */}
        <Hoja nombre={completo} id="capas">
          <Cabecera numero={numero("capas")} antetitulo={PAGINA.contaste.antetitulo} titulo="Tu manifestación *tiene tres planos*" />
          <TresPlanos deseo={deseo ? recortar(deseo, 120).replace(/[.\s]+$/, "") : undefined} />
        </Hoja>

        {/* 03 · Her level: the three levels, the gauge and how her energy moves */}
        <Hoja nombre={completo} id="nivel">
          <Cabecera numero={numero("nivel")} antetitulo={PAGINA.nivel.antetitulo} titulo={`${PAGINA.nivel.titulo} *${nivel.nombre}*`} />
          <p className="mx-auto mt-6 max-w-[34rem] text-center leading-relaxed text-texto">
            Hay tres niveles para manifestar. El salto de uno a otro no lo da una técnica nueva: lo da pasar de transformar lo que tenés a transformar quién sos, y de visitar lo que deseás a habitarlo.
          </p>
          <TresCapas nivel={nivelId} />
          <h3 className={`${ETIQUETA} mt-9 text-acento`}>{PAGINA.nivel.vivis}</h3>
          <div className="mt-3">
            <Lista items={nivel.vivis} />
          </div>
        </Hoja>

        {/* 04 · Survival or creation: where she manifests from today */}
        <Hoja nombre={completo} id="energia">
          <Cabecera numero={numero("energia")} antetitulo="Tu estado energético" titulo="Desde dónde *manifestás hoy*" />
          <Disposicion nivel={nivelId} enTrato={(x) => enTrato(x)} />
        </Hoja>

        {/* 05 · The energy behind her wish, and what her level trains */}
        <Hoja nombre={completo} id="entrenar">
          <Cabecera numero={numero("entrenar")} antetitulo="Tu entrenamiento" titulo="Mismo deseo, *distinta energía*" />
          <div className="mt-6">
            <Frecuencia nivel={nivelId} />
          </div>
          <Entrenar nivel={nivelId} area={areaId} enTrato={(x) => enTrato(x)} />
        </Hoja>

        {/* 04 · What protects her and what it costs her */}
        <Hoja nombre={completo} id="protege">
          <Cabecera numero={numero("protege")} antetitulo="Tu información interna" titulo="Un deseo, *cinco capas que no coinciden*" />
          <Incoherencia area={areaId} deseo={deseo ? recortar(deseo, 90).replace(/[.\s]+$/, "") : undefined} enTrato={(x) => enTrato(x)} />
        </Hoja>

        {/* The filter: the same opportunity, threat or possibility */}
        <Hoja nombre={completo} id="filtro">
          <Cabecera numero={numero("filtro")} antetitulo="Tu información interna" titulo="La misma oportunidad, *dos realidades*" />
          <Filtro area={areaId} enTrato={(x) => enTrato(x)} />
        </Hoja>

        {/* 05 · The old identity, the common enemy */}
        <Hoja nombre={completo} id="bucle">
          <Cabecera numero={numero("bucle")} antetitulo={PAGINA.bucle.antetitulo} titulo={PAGINA.bucle.titulo} />
          <p className="mx-auto mt-5 max-w-[36rem] text-center leading-relaxed text-texto">{PAGINA.bucle.texto}</p>
          <Bucle pasos={enTrato(BUCLE_AUTOMATICO)} nivel={nivelId} />
        </Hoja>

        {/* Emotional familiarity */}
        <Hoja nombre={completo} id="familiaridad">
          <Cabecera numero={numero("familiaridad")} antetitulo="La familiaridad emocional" titulo="Lo que repetís, *se vuelve normal*" />
          <Familiaridad enTrato={(x) => enTrato(x)} />
        </Hoja>

        {/* 06 · Why she goes back (draft) */}
        <Hoja nombre={completo} id="volver">
          <Cabecera numero={numero("volver")} antetitulo="Acá quiero frenar un momento" titulo="Quizás no te faltó *capacidad*" />
          <Quizas area={areaId} nivel={nivelId} enTrato={(x) => enTrato(x)} />
        </Hoja>

        {/* 07 · The order that opens the door: her files and her three months */}
        <Hoja nombre={completo} id="archivos">
          <Cabecera numero={numero("archivos")} antetitulo={PAGINA.archivos.antetitulo} titulo="Los 13 archivos: *de pobreza a riqueza*" />
          <TreceArchivos area={areaId} enTrato={(x) => enTrato(x)} />
        </Hoja>

        {/* Her root file, and how a file is updated */}
        <Hoja nombre={completo} id="raiz">
          <Cabecera numero={numero("raiz")} antetitulo="Tu archivo raíz" titulo="El primero que *vas a reescribir*" />
          <Archivos soltar={area.soltar} encarnar={area.encarnar} codigo={datos.codigo} />
          <div className="mt-10">
            <Metodo area={areaId} />
          </div>
        </Hoja>

        {/* 08 · Her plan, as a checklist */}
        <Hoja nombre={completo} id="plan">
          <Cabecera numero={numero("plan")} antetitulo={PAGINA.plan.antetitulo} titulo="Actualizá tus archivos *en tres meses*" />
          <p className="mx-auto mt-4 max-w-[34rem] text-center leading-relaxed text-texto">{t(PAGINA.plan.texto)}</p>
          <PlanTresMeses codigo={datos.codigo} meses={meses} />
          {area.nota && <p className="mt-6 text-center text-sm text-gris">{area.nota}</p>}
        </Hoja>

        {/* 09 · The bridge decision */}
        <Hoja nombre={completo} id="decision">
          <Cabecera numero={numero("decision")} antetitulo={PAGINA.decision.antetitulo} titulo="Una decisión *te cruza al otro lado*" />
          <Puente vieja={nivel.vieja} nueva={nivel.nueva} etiquetas={[PAGINA.decision.vieja, PAGINA.decision.nueva]} />
          <p className="mt-9 text-center font-bajada text-lg italic text-acento">{PAGINA.decision.intro}</p>
          <p className="mx-auto mt-2 max-w-[32rem] text-balance text-center font-display text-2xl font-black leading-tight text-acento">{perfil.decision}</p>
          <div className="mt-8">
            <Clave etiqueta="La pregunta más profunda">¿Qué tendría que dejar de considerar verdadero para que la vida que deseo deje de parecerme extraordinaria?</Clave>
          </div>
          <div className="text-center">
            <Compromiso nombre={nombre} codigo={datos.codigo} />
          </div>
        </Hoja>

        {/* 10 · Daily practice: she writes it, and it stays with her link */}
        <Hoja nombre={completo} id="dia">
          <Cabecera numero={numero("dia")} antetitulo={PAGINA.dia.antetitulo} titulo="Cada día *empieza de cero*" />
          <p className="mx-auto mt-4 max-w-[34rem] text-center leading-relaxed text-texto print:hidden">{PAGINA.dia.texto}</p>
          <p className="mx-auto mt-4 hidden max-w-[34rem] text-center leading-relaxed text-texto print:block">{PAGINA.dia.textoPapel}</p>
          <PracticaDiaria codigo={datos.codigo} momentos={nivel.dia} guardadas={diario} enLinea={Boolean(datos.clave)} />
        </Hoja>

        {/* 11 · Two ways */}
        <Hoja nombre={completo} id="futuro">
          <Cabecera numero={numero("futuro")} antetitulo="Riesgo principal" titulo="Si nada *cambia…*" />
          {diciembre && (
            <>
              <p className="mt-6 text-gris">{PAGINA.futuro.diciembre}</p>
              <blockquote className="mt-2 border-l-2 border-[var(--color-vino)] pl-4">
                <Frase texto={diciembre} />
              </blockquote>
            </>
          )}
          <p className="mt-4 leading-relaxed text-texto">{perfil.riesgo}</p>
          <Curvas className="tarjeta mt-8 p-4 sm:p-7" />
        </Hoja>

        {/* First and second order */}
        <Hoja nombre={completo} id="orden">
          <Cabecera numero={numero("orden")} antetitulo="Tu potencial" titulo="Del primer orden *al segundo*" />
          {deseo && (
            <>
              <p className="mt-6 text-gris">{PAGINA.futuro.deseo}</p>
              <blockquote className="mt-2 border-l-2 border-acento pl-4">
                <Frase texto={recortar(deseo, 180)} />
              </blockquote>
            </>
          )}
          <Ordenes />
        </Hoja>

        {/* 12 · Mantra */}
        <Hoja nombre={completo} tono="oscuro" id="mantra">
          <div className="text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[var(--color-cielo)]">{numero("mantra")} · {PAGINA.mantra.antetitulo}</p>
            <span aria-hidden className="mx-auto mt-6 block h-px w-14 bg-[var(--color-cielo)]/70" />
            <p className="mx-auto mt-8 max-w-[34rem] text-balance font-bajada text-[2.2rem] font-medium italic leading-[1.15] text-crema sm:text-[3rem]">«{MANTRA}»</p>
            <span aria-hidden className="mx-auto mt-8 block h-px w-14 bg-[var(--color-cielo)]/70" />
            <p className="mx-auto mt-6 max-w-[28rem] font-bajada text-lg italic text-[var(--color-cielo)]">
              {nombre}, {PAGINA.mantra.intro}
            </p>
            <FasesLunares className="mt-10 text-[var(--color-cielo)]/70" />
          </div>
        </Hoja>

        {/* 13 · Letter */}
        <Hoja nombre={completo} id="carta">
          <div className="mx-auto max-w-[36rem]">
            <p className="text-center text-[11px] font-semibold uppercase tracking-[0.3em] text-acento">{numero("carta")} · {PAGINA.carta.antetitulo}</p>
            <div className="mt-8 space-y-4 leading-relaxed text-texto">
              <p className="font-bajada text-2xl italic text-acento">{t(PAGINA.carta.saludo)}</p>
              {PAGINA.carta.parrafos.map((p, i) => (
                <p key={p}>{i === 0 ? `${sigue ? enTrato(SIGUE[sigue]) : PAGINA.carta.abre} ${t(p)}` : t(p)}</p>
              ))}
              <p>{PAGINA.carta.despedida}</p>
            </div>
            <MiDeseo />
            <Manuscrita className="mt-2 !text-[3.8rem] leading-none text-acento">{PAGINA.carta.firma}</Manuscrita>
          </div>
          <div className="mt-10 flex flex-col items-center gap-6 text-center print:hidden">
            <a
              href="#siguiente"
              className="inline-flex items-center gap-3 rounded-[10px] bg-[linear-gradient(135deg,#a12323,#721010,#4a0909)] px-6 py-3.5 text-[13px] font-semibold uppercase tracking-[0.16em] text-crema shadow-[0_10px_24px_-12px_rgba(114,16,16,.7)] transition hover:brightness-110"
            >
              {PAGINA.carta.boton}
              <ArrowDown aria-hidden className="h-4 w-4 shrink-0" strokeWidth={2.2} />
            </a>
            <BotonGuardar nombre={completo} />
          </div>
        </Hoja>

        {/* 14 · Level unlocked: what her next level looks like */}
        <Hoja nombre={completo} id="siguiente">
          <Cabecera numero={numero("siguiente")} antetitulo="Nivel desbloqueado" titulo="El siguiente *nivel*" />
          <p className="mt-3 text-center font-bajada text-xl italic text-acento">{nombre}, {enTrato(PAGINA.siguienteNivel.bajada)}</p>
          <Estrella5 nivel={nivelId} />
          <AlAlcance
            items={[
              ...(deseo ? [{ titulo: PAGINA.siguienteNivel.deseo, texto: recortar(deseo, 120) }] : []),
              { titulo: PAGINA.decision.nueva, texto: nivel.nueva },
              { titulo: PAGINA.siguienteNivel.decision, texto: perfil.decision },
              { titulo: PAGINA.siguienteNivel.mantra, texto: perfil.mantra },
            ]}
          />
          <div className="mt-8">
            <Clave etiqueta="La última pregunta">Si mañana Dios te concediera todo lo que le estás pidiendo… ¿qué necesitarías aprender para cuidar esa nueva realidad?</Clave>
          </div>
          <p className="mx-auto mt-10 max-w-[30rem] text-center font-bajada text-xl italic leading-snug text-acento">{PAGINA.siguienteNivel.cierre}</p>
        </Hoja>

        {/* The offer: a sheet of another color, like the reference */}
        <Hoja nombre={completo} tono="salvia" id={CIERRE}>
          <div className="flex flex-col items-center text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-acento">{PAGINA.siguiente.antetitulo}</p>
            <h2 className="mt-3 max-w-[32rem] text-balance font-display text-[1.6rem] font-black leading-tight text-tinta sm:text-[2.1rem]">{t(paso.titulo)}</h2>
            {falta && <p className="mt-5 max-w-[36rem] leading-relaxed text-texto">{enTrato(FALTA[falta])}</p>}
            <p className="mt-4 max-w-[36rem] leading-relaxed text-texto">{paso.texto}</p>
            <ul className="mt-8 w-full max-w-[36rem] border-t border-tinta/20 text-left">
              {enTrato(PILARES).map((p) => (
                <li key={p.numero} className="flex gap-5 border-b border-tinta/20 py-4">
                  <span aria-hidden className="w-8 shrink-0 font-bajada text-2xl italic leading-none text-acento">{p.numero}</span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-tinta">{p.titulo}</h3>
                    <p className="mt-1 leading-relaxed text-texto"><Texto>{p.texto}</Texto></p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-10 flex w-full justify-center">
              <BotonDestino destino={destino} link={link} boton={paso.boton} origen="roadmap" />
            </div>
            {/* For a shared device. Down here, away from the first tap: it closes the roadmap on this phone. */}
            <form action={salir} className="mt-12 text-sm text-gris print:hidden">
              {PAGINA.salir.pregunta} {nombre}?{" "}
              <button type="submit" className="min-h-11 underline underline-offset-4 transition hover:text-tinta">
                {PAGINA.salir.boton}
              </button>
            </form>
          </div>
        </Hoja>
      </main>
      <BarraCapitulos capitulos={capitulos} codigo={datos.codigo} />
    </>
  );
}

/** One of her open answers, quoted word for word. */
/** Her words in italics, smaller when the answer is long so the PDF sheet still fits. */
function Frase({ texto }: { texto: string }) {
  const tamano = texto.length > 320 ? "text-base md:text-lg" : texto.length > 160 ? "text-lg md:text-xl" : "text-xl md:text-[1.35rem]";
  return <p className={`whitespace-pre-line text-pretty font-bajada font-medium italic leading-snug ${tamano}`}>«{texto}»</p>;
}
