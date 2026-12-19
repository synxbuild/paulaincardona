"use client";

import { useState, type ReactNode } from "react";
import { Check, Copy, Download } from "lucide-react";
import { PASO_ENVIADA, PREGUNTAS } from "@/components/aplicar/preguntas";
import type { CompraGuardada, TramoEmbudo } from "@/lib/panel";
import { CLOSERS, MOTIVOS, TEMPERATURAS, type Closer } from "./contenido";
import type { Lead } from "./lead";
import { closerDelPerfil, usePerfil } from "./perfil";
import { ALTO, Avatar, BOTON_CLARO, CAMPO, Vacio } from "./piezas";

const DIA = new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const NUMERO = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });

const enContacto = (l: Lead) => l.estado !== "nueva";
const agendo = (l: Lead) => Boolean(l.pasos.agendo) || l.estado === "agendada" || l.estado === "ausente";
const compro = (l: Lead) => l.estado === "compro";
const vendido = (leads: Lead[]) => leads.filter(compro).reduce((suma, l) => suma + (l.venta ?? 0), 0);
const dolares = (monto: number) => `USD ${NUMERO.format(monto)}`;
const parte = (n: number, total: number) => (total > 0 ? `${Math.round((n / total) * 100)} %` : "0 %");

function mediana(valores: number[]): number | null {
  if (valores.length === 0) return null;
  const orden = [...valores].sort((a, b) => a - b);
  return orden[Math.floor((orden.length - 1) / 2)];
}

function espera(minutos: number | null): string {
  if (minutos === null) return "Sin datos";
  if (minutos < 60) return `${minutos} min`;
  if (minutos < 48 * 60) return `${Math.round(minutos / 60)} h`;
  return `${Math.round(minutos / 1440)} días`;
}

type Renglon = { nombre: string; valor: number };

/** Counts leads by a value, the most frequent first. A lead can count in several (what they already tried). */
function contar(leads: Lead[], de: (lead: Lead) => string | string[] | undefined): Renglon[] {
  const cuenta = new Map<string, number>();
  for (const lead of leads) {
    const valores = de(lead);
    for (const v of Array.isArray(valores) ? valores : [valores]) if (v) cuenta.set(v, (cuenta.get(v) ?? 0) + 1);
  }
  return [...cuenta].map(([nombre, valor]) => ({ nombre, valor })).sort((a, b) => b.valor - a.valor);
}

/** In the order of the form, with the options nobody chose: there, zero is an answer too. */
function contarOpciones(leads: Lead[], id: string): Renglon[] {
  const pregunta = PREGUNTAS.find((p) => p.id === id);
  if (!pregunta || pregunta.tipo === "abierta") return [];
  // «Cursos o programas pagos, Libros»: the answer comes as a single text.
  return pregunta.opciones.map((o) => ({
    nombre: o.texto,
    valor: leads.filter((l) => (pregunta.tipo === "unica" ? l.r[id] === o.texto : l.r[id]?.includes(o.texto))).length,
  }));
}

const PASOS_FORMULARIO: Record<string, string> = {
  area: "Área",
  deseo: "Qué quiere",
  dolor: "Qué le pasa hoy",
  intentos: "Qué intentó",
  falta: "Qué necesita",
  diciembre: "Si todo sigue igual",
  sigue: "Hace cuánto sigue a Paula",
  inversion: "Cuánto invertiría",
};

/** People who reached each step: whoever got further also went through the ones before. */
function armarEmbudo(embudo: TramoEmbudo[]): Renglon[] {
  const nombres = [
    "Vieron la página",
    "Abrieron el formulario",
    ...PREGUNTAS.slice(1).map((p) => `Llegaron a «${PASOS_FORMULARIO[p.id] ?? p.titulo}»`),
    "Llegaron a sus datos",
    "Enviaron la aplicación",
  ];
  return nombres.slice(0, PASO_ENVIADA + 1).map((nombre, paso) => ({
    nombre,
    valor: embudo.filter((e) => e.paso >= paso).reduce((suma, e) => suma + e.personas, 0),
  }));
}

/** Each tagged link and how many people from it reached a step, the busiest first. */
function enlaces(embudo: TramoEmbudo[]) {
  return [...new Set(embudo.map((e) => e.link))]
    .map((link) => ({
      link,
      llegaron: (paso: number) => embudo.filter((e) => e.link === link && e.paso >= paso).reduce((suma, e) => suma + e.personas, 0),
    }))
    .sort((a, b) => b.llegaron(0) - a.llegaron(0));
}

/** What the leads say and do, all together: for marketing (who comes and what hurts) and for sales (who closes). */
export function Metricas({
  leads: todos,
  embudo,
  compras,
}: {
  leads: Lead[];
  embudo: TramoEmbudo[] | null;
  /** Sales whose email did not match any application. */
  compras: CompraGuardada[];
}) {
  const [dia, setDia] = useState("");
  // Starts with whoever is using the panel, until someone else is chosen.
  const mio = closerDelPerfil(usePerfil());
  const [elegido, setElegido] = useState<Closer | "" | null>(null);
  const closer = elegido ?? mio ?? "";
  const dias = [...new Set(todos.map((l) => l.dia))].sort().reverse();
  const leads = todos.filter((l) => (!dia || l.dia === dia) && (!closer || l.asignada === closer));
  const total = leads.length;
  const compraron = leads.filter(compro).length;
  const sueltas = dia || closer ? [] : compras;
  // People, not payments: whoever pays in two parts bought once.
  const sinFicha = new Set(sueltas.map((c) => c.email)).size;
  const conMonto = leads.filter((l) => compro(l) && l.venta).length + sinFicha;
  const sinAplicar = sueltas.reduce((suma, c) => suma + Number(c.monto ?? 0), 0);

  const origenes = contar(leads, (l) => l.fuente).map(({ nombre }) => ({ nombre, leads: leads.filter((l) => l.fuente === nombre) }));
  const campanias = contar(leads, (l) => l.origen.find(([dato]) => dato === "Primera visita")?.[1]).slice(0, 8);

  return (
    <main className="@container mx-auto w-full min-w-0 max-w-7xl space-y-6 p-4 pb-16 sm:p-6">
      <div className="flex flex-wrap items-end gap-3">
        <h1 className="mr-auto w-full text-2xl font-semibold tracking-tight sm:w-auto">Métricas</h1>
        <label className="min-w-0 grow sm:grow-0">
          <span className="sr-only">Día en que aplicaron</span>
          <select value={dia} onChange={(e) => setDia(e.target.value)} className={`${CAMPO} ${ALTO}`}>
            <option value="">Todos los días</option>
            {dias.map((d) => (
              <option key={d} value={d}>
                {DIA.format(new Date(d))}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-0 grow sm:grow-0">
          <span className="sr-only">Closer</span>
          <select value={closer} onChange={(e) => setElegido(e.target.value as Closer | "")} className={`${CAMPO} ${ALTO}`}>
            <option value="">Todo el equipo</option>
            {Object.entries(CLOSERS).map(([id, nombre]) => (
              <option key={id} value={id}>
                {nombre}
              </option>
            ))}
          </select>
        </label>
        {/* A file, not a page: it must not be opened by the router. */}
        <a href="/equipo/planilla" download className={BOTON_CLARO}>
          <Download aria-hidden className="h-4 w-4" /> Descargar planilla
        </a>
      </div>

      <dl className="grid grid-cols-2 gap-3 @2xl:grid-cols-3 @min-[60rem]:grid-cols-6">
        <Numero nombre="Leads" valor={NUMERO.format(total)} detalle={`${leads.filter((l) => l.camino !== "whatsapp").length} de USD 500 o más`} />
        <Numero nombre="En contacto" valor={NUMERO.format(leads.filter(enContacto).length)} detalle={`${parte(leads.filter(enContacto).length, total)} de los leads`} />
        <Numero nombre="Agendaron" valor={NUMERO.format(leads.filter(agendo).length)} detalle={`${parte(leads.filter(agendo).length, total)} de los leads`} />
        <Numero nombre="Compraron" valor={NUMERO.format(compraron + sinFicha)} detalle={sinFicha > 0 ? `${sinFicha} sin aplicación` : `${parte(compraron, total)} de los leads`} />
        <Numero nombre="Vendido" valor={dolares(vendido(leads) + sinAplicar)} detalle={conMonto > 0 ? `${dolares((vendido(leads) + sinAplicar) / conMonto)} por persona` : "Todavía sin ventas"} />
        <Numero nombre="Primer contacto" valor={espera(mediana(leads.flatMap((l) => l.respuesta ?? [])))} detalle="Tiempo típico del equipo" />
      </dl>

      {embudo && embudo.some((e) => e.link) && (
        <Tarjeta titulo="Links y QR" nota="Cuánta gente trajo cada link con marca y qué hizo después. Desde que se mide, sin los filtros de arriba.">
          <Tabla columnas={["Link", "Entraron", "Abrieron el formulario", "Aplicaron", "Agendaron", "Compraron", "Vendido"]}>
            {enlaces(embudo).map(({ link, llegaron }) => {
              const suyos = todos.filter((l) => l.link === link);
              return (
                <Fila
                  key={link}
                  titulo={link || "Sin marca"}
                  valores={[llegaron(0), llegaron(1), llegaron(PASO_ENVIADA), suyos.filter(agendo).length, suyos.filter(compro).length, dolares(vendido(suyos))]}
                />
              );
            })}
          </Tabla>
        </Tarjeta>
      )}

      {total === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white">
          <Vacio titulo="Sin leads para mostrar" texto="Cuando entren las primeras aplicaciones, acá se arma todo solo." />
        </div>
      ) : (
        <>
          <div className="grid gap-4 @min-[75rem]:grid-cols-2">
            <Tarjeta titulo="El equipo" nota="Cada lead cuenta para el closer que lo tiene asignado.">
              <Tabla columnas={["Closer", "Leads", "En contacto", "Agendaron", "Compraron", "Vendido", "Contacto en"]}>
                {([...Object.keys(CLOSERS), null] as (Closer | null)[]).map((id) => {
                  const suyos = leads.filter((l) => l.asignada === id);
                  if (suyos.length === 0) return null;
                  return (
                    <Fila
                      key={id ?? "nadie"}
                      titulo={<Avatar closer={id} conNombre />}
                      valores={[
                        suyos.length,
                        suyos.filter(enContacto).length,
                        suyos.filter(agendo).length,
                        suyos.filter(compro).length,
                        dolares(vendido(suyos)),
                        espera(mediana(suyos.flatMap((l) => l.respuesta ?? []))),
                      ]}
                    />
                  );
                })}
              </Tabla>
            </Tarjeta>
            <Tarjeta titulo="De dónde vienen" nota="El primer link que los trajo a la web, si su navegador lo recuerda.">
              <Tabla columnas={["Origen", "Leads", "Agendaron", "Compraron", "Vendido"]}>
                {origenes.map(({ nombre, leads: suyos }) => (
                  <Fila key={nombre} titulo={nombre} valores={[suyos.length, suyos.filter(agendo).length, suyos.filter(compro).length, dolares(vendido(suyos))]} />
                ))}
              </Tabla>
              {campanias.length > 0 && (
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <h3 className="text-sm text-slate-600">Campañas y links</h3>
                  <Barras filas={campanias} total={total} />
                </div>
              )}
            </Tarjeta>
          </div>

          <div className="grid gap-4 @2xl:grid-cols-2 @min-[60rem]:grid-cols-3">
            <Tarjeta titulo="Qué quieren cambiar">
              <Barras filas={contarOpciones(leads, "area")} total={total} />
            </Tarjeta>
            <Tarjeta titulo="En qué nivel están">
              <Barras filas={contarOpciones(leads, "nivel")} total={total} />
            </Tarjeta>
            <Tarjeta titulo="Cuánto invertirían">
              <Barras filas={contarOpciones(leads, "inversion")} total={total} />
            </Tarjeta>
            <Tarjeta titulo="Qué creen que necesitan">
              <Barras filas={contarOpciones(leads, "falta")} total={total} />
            </Tarjeta>
            <Tarjeta titulo="Qué intentaron" nota="Podían marcar varias.">
              <Barras filas={contarOpciones(leads, "intentos")} total={total} />
            </Tarjeta>
            <Tarjeta titulo="Hace cuánto siguen a Paula">
              <Barras filas={contarOpciones(leads, "sigue")} total={total} />
            </Tarjeta>
            <Tarjeta titulo="Interés" nota="Según sus respuestas.">
              <Barras filas={Object.entries(TEMPERATURAS).map(([id, nombre]) => ({ nombre, valor: leads.filter((l) => l.temperatura === id).length }))} total={total} />
            </Tarjeta>
            <Tarjeta titulo="País">
              <Barras filas={contar(leads, (l) => l.pais || "Otro").slice(0, 6)} total={total} />
            </Tarjeta>
            <Tarjeta titulo="Dispositivo">
              <Barras filas={contar(leads, (l) => l.dispositivo)} total={total} />
            </Tarjeta>
            <Tarjeta titulo="Qué hacen con su roadmap">
              <Barras
                total={total}
                filas={[
                  { nombre: "Lo abrieron", valor: leads.filter((l) => l.pasos.roadmap).length },
                  { nombre: "Leyeron la mitad o más", valor: leads.filter((l) => l.pasos.leido >= 50).length },
                  { nombre: "Lo terminaron", valor: leads.filter((l) => l.pasos.termino).length },
                  { nombre: "Escribieron en su práctica", valor: leads.filter((l) => l.pasos.practica > 0).length },
                ]}
              />
            </Tarjeta>
            <Tarjeta titulo="Por qué no avanzan">
              {leads.some((l) => l.motivo) ? (
                <Barras filas={contar(leads, (l) => (l.motivo ? MOTIVOS[l.motivo] : undefined))} total={total} />
              ) : (
                <p className="text-sm text-slate-600">Se completa cuando un closer pasa un lead a «No avanza» y elige el motivo.</p>
              )}
            </Tarjeta>
            {sueltas.length > 0 && (
              <Tarjeta titulo="Compras sin aplicación" nota="Compraron sin completar el formulario, o con otro mail.">
                <ul className="space-y-2 text-sm">
                  {sueltas.map((c) => (
                    <li key={c.pago} className="flex justify-between gap-3">
                      <span className="min-w-0 truncate">{c.email}</span>
                      <span className="shrink-0 tabular-nums">{c.monto === null ? `Nivel ${c.nivel}` : dolares(Number(c.monto))}</span>
                    </li>
                  ))}
                </ul>
              </Tarjeta>
            )}
          </div>

          <Palabras leads={leads} />
        </>
      )}

      {embudo && embudo.length > 0 && (
        <Tarjeta titulo="Dónde se van del formulario" nota="Todas las visitas a /aplicar desde que se mide, sin los filtros de arriba.">
          <div className="max-w-2xl">
            <Barras filas={armarEmbudo(embudo)} total={armarEmbudo(embudo)[0].valor} />
          </div>
        </Tarjeta>
      )}
    </main>
  );
}

function Numero({ nombre, valor, detalle }: { nombre: string; valor: string; detalle: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <dt className="text-sm text-slate-600">{nombre}</dt>
      <dd className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
        {valor}
        <span className="mt-1 block text-xs font-normal tracking-normal text-slate-600">{detalle}</span>
      </dd>
    </div>
  );
}

function Tarjeta({ titulo, nota, children }: { titulo: string; nota?: string; children: ReactNode }) {
  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <h2 className="text-sm font-semibold">{titulo}</h2>
      {nota && <p className="mt-0.5 text-sm text-slate-600">{nota}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Horizontal bars, all in one colour: the length is the only thing that says something. */
function Barras({ filas, total }: { filas: Renglon[]; total: number }) {
  const mayor = Math.max(1, ...filas.map((f) => f.valor));
  return (
    <ul className="mt-1 space-y-3">
      {filas.map(({ nombre, valor }) => (
        <li key={nombre} title={`${nombre}: ${valor} de ${total} (${parte(valor, total)})`}>
          <span className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 text-slate-700 [overflow-wrap:anywhere]">{nombre}</span>
            <span className="shrink-0 font-medium tabular-nums">{NUMERO.format(valor)}</span>
          </span>
          <span aria-hidden className="mt-1 block h-2 border-l border-slate-300">
            <span className="block h-full rounded-r bg-[#257de0]" style={{ width: `${(valor / mayor) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function Tabla({ columnas, children }: { columnas: string[]; children: ReactNode }) {
  return (
    <div className="relative -mx-4 overflow-x-auto px-4 sm:-mx-5 sm:px-5">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-slate-600">
            {columnas.map((nombre, i) => (
              <th key={nombre} scope="col" className={`whitespace-nowrap pb-2 font-normal ${i === 0 ? "pr-3 text-left" : "pl-3 text-right"}`}>
                {nombre}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">{children}</tbody>
      </table>
    </div>
  );
}

function Fila({ titulo, valores }: { titulo: ReactNode; valores: (string | number)[] }) {
  return (
    <tr>
      <th scope="row" className="whitespace-nowrap py-2.5 pr-3 text-left font-medium">
        {titulo}
      </th>
      {valores.map((valor, i) => (
        <td key={i} className="whitespace-nowrap py-2.5 pl-3 text-right tabular-nums">
          {valor}
        </td>
      ))}
    </tr>
  );
}

const TEMAS = { dolor: "Qué les pasa y qué los frena", deseo: "Qué quieren para 2027", diciembre: "Si todo sigue igual" } as const;

/** Their own words, to write ads and emails with them. */
function Palabras({ leads }: { leads: Lead[] }) {
  const [tema, setTema] = useState<keyof typeof TEMAS>("dolor");
  const [area, setArea] = useState("");
  const [todas, setTodas] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const areas = contarOpciones(leads, "area").filter((a) => a.valor > 0);
  const frases = leads.filter((l) => l.r[tema] && (!area || l.r.area === area));

  async function copiar() {
    await navigator.clipboard.writeText(frases.map((l) => `- ${l.r[tema]}`).join("\n")).catch(() => {});
    setCopiado(true);
    window.setTimeout(() => setCopiado(false), 2000);
  }

  return (
    <Tarjeta titulo="Con sus palabras" nota="Para escribir anuncios, mails y guiones como hablan. Son textos privados: no publicarlos tal cual.">
      <div className="flex flex-wrap gap-2">
        <label className="grow sm:grow-0">
          <span className="sr-only">Tema</span>
          <select value={tema} onChange={(e) => setTema(e.target.value as keyof typeof TEMAS)} className={`${CAMPO} ${ALTO}`}>
            {Object.entries(TEMAS).map(([id, nombre]) => (
              <option key={id} value={id}>
                {nombre}
              </option>
            ))}
          </select>
        </label>
        <label className="grow sm:grow-0">
          <span className="sr-only">Área</span>
          <select value={area} onChange={(e) => setArea(e.target.value)} className={`${CAMPO} ${ALTO}`}>
            <option value="">Todas las áreas</option>
            {areas.map(({ nombre }) => (
              <option key={nombre}>{nombre}</option>
            ))}
          </select>
        </label>
        <button type="button" onClick={copiar} className={BOTON_CLARO}>
          {copiado ? <Check aria-hidden className="h-4 w-4" /> : <Copy aria-hidden className="h-4 w-4" />}
          <span aria-live="polite">{copiado ? "Copiadas" : `Copiar las ${frases.length}`}</span>
        </button>
      </div>
      <ul className="mt-4 columns-1 gap-4 @2xl:columns-2 @min-[60rem]:columns-3">
        {(todas ? frases : frases.slice(0, 9)).map((l) => (
          <li key={l.id} className="mb-4 break-inside-avoid rounded-lg bg-slate-50 p-4">
            <p className="leading-relaxed [overflow-wrap:anywhere]">{l.r[tema]}</p>
            <p className="mt-2 text-xs text-slate-600">
              {l.r.area} · {l.inversion}
            </p>
          </li>
        ))}
      </ul>
      {!todas && frases.length > 9 && (
        <button type="button" onClick={() => setTodas(true)} className={BOTON_CLARO}>
          Ver las {frases.length}
        </button>
      )}
    </Tarjeta>
  );
}
