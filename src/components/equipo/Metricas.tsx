"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Check, ChevronDown, Copy, Download } from "lucide-react";
import { PASO_ENVIADA, PREGUNTAS, PREGUNTAS_PROGRAMA, pasoDe } from "@/components/aplicar/preguntas";
import type { CompraGuardada, TramoEmbudo } from "@/lib/panel";
import { CLOSERS, MOTIVOS, TEMPERATURAS, TICKETS, enPesos, leerReserva, type Closer } from "./contenido";
import { reservaDe, type Lead } from "./lead";
import { closerDelPerfil, usePerfil } from "./perfil";
import { ALTO, Avatar, BOTON_CLARO, CAMPO, Vacio } from "./piezas";

const DIA = new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const NUMERO = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });

const sinAtender = (l: Lead) => l.estado === "nueva";
const agendo = (l: Lead) => Boolean(l.pasos.agendo) || l.estado === "agendada" || l.estado === "ausente";
const compro = (l: Lead) => l.estado === "compro";
const cuantos = (leads: Lead[], cumple: (lead: Lead) => boolean) => leads.filter(cumple).length;
const vendido = (leads: Lead[]) => leads.filter(compro).reduce((suma, l) => suma + (l.venta ?? 0), 0);
const dolares = (monto: number) => `USD ${NUMERO.format(monto)}`;
/** Whop payments without an application that are a sale: a reservation is not a sale yet, it is counted apart. */
const soloVentas = (pagos: CompraGuardada[]) => pagos.filter((c) => !leerReserva(c.nivel));
/** People, not payments: whoever pays in two parts bought once. */
const personasSinFicha = (sueltas: CompraGuardada[]) => new Set(sueltas.map((c) => c.email)).size;
/** What the closers wrote down plus what was paid in Whop without an application. */
const plataDe = (leads: Lead[], sueltas: CompraGuardada[]) => vendido(leads) + sueltas.reduce((suma, c) => suma + Number(c.monto ?? 0), 0);
/**
 * A real conversation: they wrote back, booked a call, or a closer is talking with them. A first message nobody
 * answered does not count.
 */
const hablamos = (l: Lead) => Boolean(l.pasos.escribio) || agendo(l) || l.estado === "contactada" || l.estado === "pago" || compro(l);
/** «Menos de 1 %» is not the same as nobody. */
const parte = (n: number, total: number) => {
  const porciento = total > 0 ? (n / total) * 100 : 0;
  return porciento > 0 && porciento < 1 ? "<1 %" : `${Math.round(porciento)} %`;
};

function mediana(valores: number[]): number | null {
  if (valores.length === 0) return null;
  const orden = [...valores].sort((a, b) => a - b);
  return orden[Math.floor((orden.length - 1) / 2)];
}

/** How long the team takes to answer. Empty while nobody was answered. */
function demora(leads: Lead[]): string {
  const minutos = mediana(leads.flatMap((l) => l.respuesta ?? []));
  if (minutos === null) return "";
  if (minutos < 60) return `${minutos} min`;
  if (minutos < 48 * 60) return `${Math.round(minutos / 60)} h`;
  return `${Math.round(minutos / 1440)} días`;
}

type Renglon = { nombre: string; valor: number };

/** Counts leads by a value, the most frequent first. */
function contar(leads: Lead[], de: (lead: Lead) => string | undefined): Renglon[] {
  const cuenta = new Map<string, number>();
  for (const lead of leads) {
    const valor = de(lead);
    if (valor) cuenta.set(valor, (cuenta.get(valor) ?? 0) + 1);
  }
  return [...cuenta].map(([nombre, valor]) => ({ nombre, valor })).sort((a, b) => b.valor - a.valor);
}

/** Every option of a question, with the ones nobody chose. */
function contarOpciones(leads: Lead[], id: string): Renglon[] {
  const pregunta = PREGUNTAS.find((p) => p.id === id);
  if (!pregunta || pregunta.tipo === "abierta") return [];
  // «Cursos o programas pagos, Libros»: the answer comes as a single text.
  return pregunta.opciones.map((o) => ({
    nombre: o.texto,
    valor: cuantos(leads, (l) => (pregunta.tipo === "unica" ? l.r[id] === o.texto : Boolean(l.r[id]?.includes(o.texto)))),
  }));
}

/** What the form asks, in two or three words. */
const PASOS_FORMULARIO: Record<string, string> = {
  nivel: "En qué nivel está",
  area: "Qué área quiere cambiar",
  deseo: "Qué quiere para 2027",
  dolor: "Qué quiere y qué le frena",
  intentos: "Qué intentó",
  falta: "Qué necesita",
  diciembre: "Si todo sigue igual",
  sigue: "Hace cuánto sigue a Paula",
  inversion: "Cuánto invertiría",
};

/** People who got to a step of the form: whoever got further also went through the ones before. */
const llegaron = (embudo: TramoEmbudo[], paso: number) => embudo.filter((e) => e.paso >= paso).reduce((suma, e) => suma + e.personas, 0);

/** The form question by question: how many saw each one and how many left there. */
function porPregunta(embudo: TramoEmbudo[]) {
  return [...PREGUNTAS_PROGRAMA.map((p) => PASOS_FORMULARIO[p.id] ?? p.titulo), "Sus datos"].map((nombre, i) => {
    const valor = llegaron(embudo, pasoDe(i));
    return { nombre, valor, seFueron: valor - llegaron(embudo, pasoDe(i + 1)) };
  });
}

const VISTAS = { ventas: "Ventas", personas: "Las personas", origen: "De dónde vienen" } as const;
type Vista = keyof typeof VISTAS;

/** One question at a time: how much was sold and by whom, who the people are, and where they come from. */
export function Metricas({
  leads: todos,
  embudo,
  compras,
}: {
  leads: Lead[];
  embudo: TramoEmbudo[] | null;
  /** Sales and reservations whose email did not match any application. */
  compras: CompraGuardada[];
}) {
  const [vista, setVista] = useState<Vista>("ventas");
  const [dia, setDia] = useState("");
  // Starts with whoever is using the panel, until someone else is chosen.
  const mio = closerDelPerfil(usePerfil());
  const [elegido, setElegido] = useState<Closer | "" | null>(null);
  const closer = elegido ?? mio ?? "";
  const dias = [...new Set(todos.map((l) => l.dia))].sort().reverse();
  const leads = todos.filter((l) => (!dia || l.dia === dia) && (!closer || l.asignada === closer));
  // They have neither a day nor a closer: they only count when nothing is filtered.
  const sueltas = dia || closer ? [] : compras;

  return (
    <main className="@container w-full min-w-0 space-y-6 p-4 pb-16 sm:p-6">
      <Logro leads={todos} compras={compras} />
      {/* With room, everything in one row. */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex w-full items-center justify-between gap-3 @6xl:contents">
          <h1 className="text-2xl font-semibold tracking-tight @6xl:mr-3">Métricas</h1>
          {/* A file, not a page: it must not be opened by the router. */}
          <a href="/equipo/planilla" download className={`${BOTON_CLARO} @6xl:order-last`}>
            <Download aria-hidden className="h-4 w-4" /> Descargar planilla
          </a>
        </div>
        <div role="group" aria-label="Qué mirar" className="grid w-full grid-cols-3 gap-1 rounded-lg bg-slate-200/70 p-1 @2xl:mr-auto @2xl:w-auto">
          {(Object.entries(VISTAS) as [Vista, string][]).map(([id, nombre]) => (
            <button
              key={id}
              type="button"
              aria-pressed={vista === id}
              onClick={() => setVista(id)}
              className="min-h-11 rounded-md px-2 text-sm font-medium leading-tight text-slate-600 transition-colors hover:text-slate-900 aria-pressed:bg-white aria-pressed:text-slate-900 aria-pressed:shadow-sm sm:min-h-9 sm:px-4"
            >
              {nombre}
            </button>
          ))}
        </div>
        {/* Links and visits are counted since the first day, for the whole team: there is nothing to filter there. */}
        {vista !== "origen" && (
          <>
            <label className="min-w-0 flex-1 basis-32 @2xl:flex-none @6xl:w-44">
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
            <label className="min-w-0 flex-1 basis-32 @2xl:flex-none">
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
          </>
        )}
      </div>

      {vista === "origen" ? (
        <DeDonde leads={todos} embudo={embudo ?? []} />
      ) : leads.length === 0 && (vista === "personas" || sueltas.length === 0) ? (
        <div className="rounded-xl border border-slate-200 bg-white">
          <Vacio titulo="Sin leads para mostrar" texto="Cuando entren las aplicaciones, acá se arma todo solo." />
        </div>
      ) : vista === "ventas" ? (
        <Ventas leads={leads} sueltas={sueltas} />
      ) : (
        <Personas leads={leads} />
      )}
    </main>
  );
}

/* ---------- What the team achieved ---------- */

const DESDE = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "long", timeZone: "UTC" });

/**
 * The whole team since the first application, whatever is filtered below: from the forms to the people who said
 * yes. It sits above the title, so it does not read as part of the filters.
 */
function Logro({ leads, compras }: { leads: Lead[]; compras: CompraGuardada[] }) {
  if (leads.length === 0) return null;
  const sueltas = soloVentas(compras);
  const formularios = leads.length;
  const charlas = cuantos(leads, hablamos);
  const conFicha = cuantos(leads, compro);
  const compraron = conFicha + personasSinFicha(sueltas);
  const plata = plataDe(leads, sueltas);
  const desde = leads.reduce((primero, l) => (l.dia < primero ? l.dia : primero), leads[0].dia);
  // Whoever bought from an application also talked with the team, so the ratio stays inside those conversations.
  const cadaCuantas = conFicha > 0 ? Math.max(1, Math.round(charlas / conFicha)) : 0;
  const numeros = [
    { numero: formularios, que: "formularios completos", nota: "" },
    { numero: charlas, que: "conversaciones reales", nota: `${parte(charlas, formularios)} de los formularios` },
    { numero: compraron, que: compraron === 1 ? "compró" : "compraron", nota: plata > 0 ? dolares(plata) : "" },
  ];

  return (
    <section aria-label="Lo que logró el equipo" className="rounded-xl bg-gradient-to-br from-[#0b1f4d] via-[#123a8f] to-[#1d4ed8] p-5 text-white shadow-sm @2xl:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-200">El equipo · desde el {DESDE.format(new Date(desde))}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight [text-wrap:balance] @2xl:text-3xl">
        {compraron === 0
          ? "La primera venta está cada vez más cerca"
          : `${NUMERO.format(compraron)} ${compraron === 1 ? "persona ya dijo" : "personas ya dijeron"} que sí`}
      </p>
      {/* Narrow, one row each: «conversaciones» does not fit in a third of a phone. */}
      <dl className="mt-6 grid divide-y divide-white/15 rounded-lg bg-white/10 @lg:grid-cols-3 @lg:divide-x @lg:divide-y-0 @lg:py-4 @2xl:mt-8 @2xl:py-5">
        {numeros.map(({ numero, que, nota }) => (
          <div key={que} className="grid min-w-0 grid-cols-[5.5rem_minmax(0,1fr)] content-start items-baseline gap-x-3 px-4 py-3 @lg:grid-cols-1 @lg:px-6 @lg:py-0">
            <dt className="text-sm leading-tight text-blue-100 @lg:mt-1">{que}</dt>
            <dd className="order-first row-span-2 text-3xl font-semibold tracking-tight tabular-nums @lg:row-span-1 @2xl:text-5xl">{NUMERO.format(numero)}</dd>
            {nota && <dd className="mt-0.5 text-xs leading-tight text-white/80 @lg:mt-1 @2xl:text-sm">{nota}</dd>}
          </div>
        ))}
      </dl>
      <p className="mt-5 text-sm text-blue-50 @2xl:text-base">
        {cadaCuantas === 1
          ? "Cada persona con la que hablamos ya compró."
          : cadaCuantas > 1
            ? `1 de cada ${cadaCuantas} personas con las que hablamos ya compró. Cada conversación cuenta.`
            : "Cada conversación cuenta."}
      </p>
    </section>
  );
}

/* ---------- How much was sold, and by whom ---------- */

function Ventas({ leads, sueltas: pagos }: { leads: Lead[]; sueltas: CompraGuardada[] }) {
  const sueltas = soloVentas(pagos);
  const reservas = [...leads.flatMap((l) => l.reservas), ...pagos.flatMap((c) => reservaDe(c) ?? [])];
  const total = leads.length;
  const sinFicha = personasSinFicha(sueltas);
  const compradores = leads.filter(compro);
  const compraron = compradores.length + sinFicha;
  const conMonto = cuantos(leads, (l) => compro(l) && Boolean(l.venta)) + new Set(sueltas.flatMap((c) => (c.monto === null ? [] : c.email))).size;
  const plata = plataDe(leads, sueltas);
  const responden = demora(leads);
  const motivos = contar(leads, (l) => (l.motivo ? MOTIVOS[l.motivo] : undefined));
  const equipo = ([...Object.keys(CLOSERS), null] as (Closer | null)[])
    .map((id) => ({ id, suyos: leads.filter((l) => l.asignada === id) }))
    .filter(({ suyos }) => suyos.length > 0);

  return (
    <>
      <section className="grid rounded-xl border border-slate-200 bg-white @2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="border-b border-slate-200 p-5 @2xl:border-b-0 @2xl:border-r @2xl:p-6">
          <h2 className="text-sm text-slate-600">Vendido</h2>
          <p className="mt-1 text-4xl font-semibold tracking-tight">{dolares(plata)}</p>
          <p className="mt-2 text-sm text-slate-600">
            {compraron === 0 ? "Todavía sin ventas" : `${compraron} ${compraron === 1 ? "persona compró" : "personas compraron"}`}
            {sinFicha > 0 && `, ${sinFicha} sin haber aplicado`}
            {conMonto > 0 && ` · ${dolares(plata / conMonto)} en promedio`}
          </p>
          {responden && (
            <p className="mt-6 text-sm text-slate-600">
              El equipo tarda <strong className="font-semibold text-slate-900">{responden}</strong> en responder
            </p>
          )}
        </div>
        <div className="p-5 @2xl:p-6">
          <h2 className="sr-only">De la aplicación a la venta</h2>
          <Barras
            total={total}
            filas={[
              { nombre: "Aplicaron", valor: total },
              { nombre: "Ya les respondimos", valor: total - cuantos(leads, sinAtender) },
              { nombre: "Agendaron una llamada", valor: cuantos(leads, agendo) },
              { nombre: "Compraron", valor: cuantos(leads, compro) },
            ]}
          />
        </div>
      </section>

      <Columnas>
        <>
          {compradores.length > 0 && (
            <Tarjeta titulo="Quiénes compraron" nota="Tocá un nombre para abrir su ficha.">
              <ul className="-my-1 divide-y divide-slate-100">
                {compradores.map((l) => (
                  <li key={l.id}>
                    <Link href={`/equipo?lead=${l.id}`} prefetch={false} className="-mx-2 flex min-h-14 items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-slate-50">
                      <Avatar closer={l.asignada} />
                      <span className="min-w-0 grow">
                        <span className="block font-medium text-blue-700 [overflow-wrap:anywhere]">{l.nombre}</span>
                        <span className="block text-sm text-slate-600">{l.ticket ? TICKETS[l.ticket].nombre : "Sin ticket anotado"}</span>
                      </span>
                      <span className="shrink-0 whitespace-nowrap tabular-nums">{l.venta ? dolares(l.venta) : "Sin monto"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Tarjeta>
          )}

          {sueltas.length > 0 && (
            <Tarjeta titulo="Compras sin aplicación" nota="Pagaron con un mail que no está en ningún lead. Si sabés de quién es, abrí su ficha y tocá «Cerrar lead».">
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
        </>
        <>
          {equipo.length > 0 && (
            <Tarjeta titulo="El equipo">
              <Tabla columnas={["Closer", "Leads", "Sin atender", "Agendaron", "Compraron", "Vendido"]}>
                {equipo.map(({ id, suyos }) => {
                  const faltan = cuantos(suyos, sinAtender);
                  return (
                    <Fila
                      key={id ?? "nadie"}
                      titulo={<Avatar closer={id} conNombre />}
                      valores={[
                        suyos.length,
                        faltan > 0 ? (
                          <span key="faltan" className="rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-900">
                            {faltan}
                          </span>
                        ) : (
                          0
                        ),
                        cuantos(suyos, agendo),
                        cuantos(suyos, compro),
                        dolares(vendido(suyos)),
                      ]}
                    />
                  );
                })}
              </Tabla>
            </Tarjeta>
          )}

          {compraron > 0 && (
            <Tarjeta titulo="Qué se vendió">
              <Tabla columnas={["Ticket", "Ventas", "Total"]}>
                {[...Object.entries(TICKETS).map(([id, { nombre }]) => [id, nombre]), [null, "Sin ticket anotado"]].map(([id, nombre]) => {
                  const suyos = leads.filter((l) => compro(l) && l.ticket === id);
                  const deWhop = sueltas.filter((c) => c.nivel === id);
                  const ventas = suyos.length + new Set(deWhop.map((c) => c.email)).size;
                  // «Without a ticket» only shows up when there is something to fix.
                  if (ventas === 0 && id === null) return null;
                  return <Fila key={nombre} titulo={nombre} valores={[ventas, dolares(vendido(suyos) + deWhop.reduce((suma, c) => suma + Number(c.monto ?? 0), 0))]} />;
                })}
              </Tabla>
            </Tarjeta>
          )}

          {reservas.length > 0 && (
            <Tarjeta titulo="Reservas" nota="Lo que pagaron para guardar su lugar, en pesos argentinos. No se suma a «Vendido» hasta que la compra se completa.">
              <Tabla columnas={["Para qué ticket", "Reservas", "Pagaron"]}>
                {[...Object.entries(TICKETS).map(([id, { nombre }]) => [id, nombre]), [null, "Sin definir"]].map(([id, nombre]) => {
                  const suyas = reservas.filter((r) => r.ticket === id);
                  return suyas.length > 0 && <Fila key={nombre} titulo={nombre} valores={[suyas.length, enPesos(suyas.reduce((suma, r) => suma + r.pesos, 0))]} />;
                })}
              </Tabla>
            </Tarjeta>
          )}

          {motivos.length > 0 && (
            <Tarjeta titulo="Por qué no avanzan">
              <Barras filas={motivos} total={motivos.reduce((suma, m) => suma + m.valor, 0)} />
            </Tarjeta>
          )}
        </>
      </Columnas>
    </>
  );
}

/* ---------- Who they are ---------- */

const porCantidad = (filas: Renglon[]) => [...filas].sort((a, b) => b.valor - a.valor);

function Personas({ leads }: { leads: Lead[] }) {
  // Where the options go from less to more they keep that order; the rest, the most chosen first.
  const preguntas: [string, Renglon[]][] = [
    ["Cuánto invertirían", contarOpciones(leads, "inversion")],
    ["Qué creen que necesitan", porCantidad(contarOpciones(leads, "falta"))],
    ["Qué intentaron antes", porCantidad(contarOpciones(leads, "intentos"))],
    ["En qué nivel están", contarOpciones(leads, "nivel")],
    ["Hace cuánto siguen a Paula", contarOpciones(leads, "sigue")],
    ["Cuánto interés muestran", Object.entries(TEMPERATURAS).map(([id, nombre]) => ({ nombre, valor: cuantos(leads, (l) => l.temperatura === id) }))],
    [
      "Qué hacen con su roadmap",
      [
        { nombre: "Lo abrieron", valor: cuantos(leads, (l) => Boolean(l.pasos.roadmap)) },
        { nombre: "Leyeron la mitad o más", valor: cuantos(leads, (l) => l.pasos.leido >= 50) },
        { nombre: "Lo terminaron", valor: cuantos(leads, (l) => Boolean(l.pasos.termino)) },
        { nombre: "Escribieron en su práctica", valor: cuantos(leads, (l) => l.pasos.practica > 0) },
      ],
    ],
    ["De qué país son", contar(leads, (l) => l.pais || "Otro").slice(0, 8)],
    ["Desde dónde entran", contar(leads, (l) => l.dispositivo)],
  ];

  return (
    <Columnas>
      <Tarjeta titulo="Lo que más se repite" nota="Tocá una pregunta para ver todas las respuestas.">
        <div className="-my-1 divide-y divide-slate-100">
          {preguntas.map(([pregunta, filas]) => (
            <Pregunta key={pregunta} pregunta={pregunta} filas={filas} total={leads.length} />
          ))}
        </div>
      </Tarjeta>
      <Palabras leads={leads} />
    </Columnas>
  );
}

/** Closed, the answer most people gave. Open, all of them. One open at a time. */
function Pregunta({ pregunta, filas, total }: { pregunta: string; filas: Renglon[]; total: number }) {
  const [primera] = porCantidad(filas);
  const nadie = filas.filter((f) => f.valor === 0).map((f) => f.nombre);
  if (!primera || primera.valor === 0) return null;
  return (
    <details name="pregunta" className="group">
      <summary className="-mx-2 flex min-h-14 cursor-pointer list-none items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-slate-50 [&::-webkit-details-marker]:hidden">
        <span className="grid min-w-0 grow gap-x-4 gap-y-0.5 @2xl:grid-cols-[14rem_minmax(0,1fr)] @2xl:items-baseline">
          <span className="text-sm text-slate-600">{pregunta}</span>
          <span className="font-medium text-slate-900 [overflow-wrap:anywhere] group-open:opacity-0 @max-2xl:group-open:hidden">{primera.nombre}</span>
        </span>
        <span className="shrink-0 text-lg font-semibold tabular-nums group-open:invisible">{parte(primera.valor, total)}</span>
        <ChevronDown aria-hidden className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
      </summary>
      <div className="pb-5 pt-1">
        <Barras filas={filas.filter((f) => f.valor > 0)} total={total} />
        {nadie.length > 0 && <p className="mt-4 text-sm text-slate-600">Nadie todavía: {nadie.join(" · ")}</p>}
      </div>
    </details>
  );
}

/* ---------- Where they come from, and where they leave ---------- */

function DeDonde({ leads, embudo }: { leads: Lead[]; embudo: TramoEmbudo[] }) {
  const links = [...new Set(embudo.map((e) => e.link))]
    .map((link) => ({ link, visitas: embudo.filter((e) => e.link === link), suyos: leads.filter((l) => l.link === link) }))
    .sort((a, b) => llegaron(b.visitas, 0) - llegaron(a.visitas, 0));
  const fuentes = contar(leads, (l) => l.fuente).map(({ nombre }) => ({ nombre, suyos: leads.filter((l) => l.fuente === nombre) }));
  const entraron = llegaron(embudo, 0);
  const preguntas = porPregunta(embudo);
  const peor = preguntas.reduce((a, b) => (b.seFueron > a.seFueron ? b : a));

  if (entraron === 0 && leads.length === 0)
    return (
      <div className="rounded-xl border border-slate-200 bg-white">
        <Vacio titulo="Sin visitas para mostrar" texto="Cuando la gente entre a la página, acá se ve de dónde vino." />
      </div>
    );

  return (
    <Columnas>
      <>
        {entraron > 0 && (
          <Tarjeta titulo="De la visita a la aplicación">
            <Barras
              total={entraron}
              filas={[
                { nombre: "Entraron a la página", valor: entraron },
                { nombre: "Abrieron el formulario", valor: llegaron(embudo, 1) },
                { nombre: "Lo enviaron", valor: llegaron(embudo, PASO_ENVIADA) },
              ]}
            />
            {peor.seFueron > 0 && (
              <details className="group mt-6 rounded-lg bg-slate-50">
                <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-2.5 text-sm text-slate-700 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 grow">
                    Donde más se van es en <strong className="font-semibold text-slate-900">«{peor.nombre}»</strong>: ahí {peor.seFueron === 1 ? "dejó" : "dejaron"} {NUMERO.format(peor.seFueron)} de{" "}
                    {NUMERO.format(peor.valor)}.
                  </span>
                  <ChevronDown aria-hidden className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                </summary>
                <div className="px-4 pb-4">
                  <Tabla columnas={["Pregunta", "La vieron", "Se fueron ahí"]}>
                    {preguntas.map(({ nombre, valor, seFueron }, i) => (
                      <Fila key={nombre} titulo={`${i + 1}. ${nombre}`} valores={[NUMERO.format(valor), seFueron > 0 ? NUMERO.format(seFueron) : "–"]} />
                    ))}
                  </Tabla>
                </div>
              </details>
            )}
          </Tarjeta>
        )}

        {fuentes.length > 0 && (
          <Tarjeta titulo="Cómo conocieron la página" nota="Lo primero que trajo a cada lead.">
            <Tabla columnas={["Origen", "Leads", "Compraron", "Vendido"]}>
              {fuentes.map(({ nombre, suyos }) => (
                <Fila key={nombre} titulo={nombre} valores={[suyos.length, cuantos(suyos, compro), dolares(vendido(suyos))]} />
              ))}
            </Tabla>
          </Tarjeta>
        )}
      </>
      <>
        {links.some(({ link }) => link) && (
          <Tarjeta titulo="Links y QR" nota="Qué trajo cada link que compartieron.">
            <Tabla columnas={["Link", "Entraron", "Aplicaron", "Compraron", "Vendido"]}>
              {links.map(({ link, visitas, suyos }) => (
                <Fila
                  key={link}
                  titulo={link ? link.replaceAll("/", " · ") : "Sin marca"}
                  valores={[NUMERO.format(llegaron(visitas, 0)), NUMERO.format(llegaron(visitas, PASO_ENVIADA)), cuantos(suyos, compro), dolares(vendido(suyos))]}
                />
              ))}
            </Tabla>
          </Tarjeta>
        )}
      </>
    </Columnas>
  );
}

/* ---------- Pieces ---------- */

/** Two columns where there is room, each as tall as it needs. If one has nothing to show, the other takes it all. */
function Columnas({ children }: { children: [ReactNode, ReactNode] }) {
  return (
    <div className="flex flex-col gap-6 @5xl:flex-row @5xl:items-start">
      <div className="min-w-0 flex-1 space-y-6 empty:hidden">{children[0]}</div>
      <div className="min-w-0 flex-1 space-y-6 empty:hidden">{children[1]}</div>
    </div>
  );
}

function Tarjeta({ titulo, nota, children }: { titulo: string; nota?: string; children: ReactNode }) {
  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 @2xl:p-6">
      <h2 className="font-semibold">{titulo}</h2>
      {nota && <p className="mt-0.5 text-sm text-slate-600">{nota}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Bars over a track that is everybody: how much of the whole each one is, at a glance. */
function Barras({ filas, total }: { filas: Renglon[]; total: number }) {
  return (
    <ul className="space-y-4">
      {filas.map(({ nombre, valor }) => (
        <li key={nombre}>
          <span className="flex items-baseline gap-3 text-sm">
            <span className="min-w-0 grow text-slate-700 [overflow-wrap:anywhere]">{nombre}</span>
            <span className="shrink-0 text-base font-semibold tabular-nums">{NUMERO.format(valor)}</span>
            <span className="w-12 shrink-0 whitespace-nowrap text-right tabular-nums text-slate-600">{parte(valor, total)}</span>
          </span>
          <span aria-hidden className="mt-1.5 block h-2 overflow-hidden rounded-full bg-slate-100">
            <span className="block h-full rounded-full bg-[#257de0]" style={{ width: `${total > 0 ? Math.min(100, (valor / total) * 100) : 0}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function Tabla({ columnas, children }: { columnas: string[]; children: ReactNode }) {
  return (
    <div className="relative -mx-5 overflow-x-auto px-5">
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

function Fila({ titulo, valores }: { titulo: ReactNode; valores: ReactNode[] }) {
  return (
    <tr>
      <th scope="row" className="py-3 pr-3 text-left font-medium">
        {titulo}
      </th>
      {valores.map((valor, i) => (
        <td key={i} className="whitespace-nowrap py-3 pl-3 text-right tabular-nums">
          {valor}
        </td>
      ))}
    </tr>
  );
}

const TEMAS = { dolor: "Qué quieren y qué los frena", deseo: "Qué quieren para 2027", diciembre: "Si todo sigue igual" } as const;

/** Their own words, to write ads and emails with them. */
function Palabras({ leads }: { leads: Lead[] }) {
  const [tema, setTema] = useState<keyof typeof TEMAS>("dolor");
  const [todas, setTodas] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const frases = leads.filter((l) => l.r[tema]);

  async function copiar() {
    await navigator.clipboard.writeText(frases.map((l) => `- ${l.r[tema]}`).join("\n")).catch(() => {});
    setCopiado(true);
    window.setTimeout(() => setCopiado(false), 2000);
  }

  return (
    <Tarjeta titulo="Con sus palabras" nota="Para escribir anuncios y mails como hablan. Son privados: no publicarlos tal cual.">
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
        <button type="button" onClick={copiar} className={BOTON_CLARO}>
          {copiado ? <Check aria-hidden className="h-4 w-4" /> : <Copy aria-hidden className="h-4 w-4" />}
          <span aria-live="polite">{copiado ? "Copiadas" : frases.length === 1 ? "Copiar" : `Copiar las ${frases.length}`}</span>
        </button>
      </div>
      <ul className="mt-4 columns-1 gap-4 @2xl:columns-2">
        {(todas ? frases : frases.slice(0, 6)).map((l) => (
          <li key={l.id} className="mb-4 break-inside-avoid rounded-lg bg-slate-50 p-4">
            <p className="leading-relaxed [overflow-wrap:anywhere]">{l.r[tema]}</p>
            {l.inversion && <p className="mt-2 text-xs text-slate-600">{l.inversion}</p>}
          </li>
        ))}
      </ul>
      {!todas && frases.length > 6 && (
        <button type="button" onClick={() => setTodas(true)} className={BOTON_CLARO}>
          Ver las {frases.length}
        </button>
      )}
    </Tarjeta>
  );
}
