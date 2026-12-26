"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Check, ChevronDown, Copy, Download } from "lucide-react";
import { PASO_ENVIADA, PREGUNTAS, PREGUNTAS_PROGRAMA, pasoDe } from "@/components/aplicar/preguntas";
import { DIAS_A_MIRAR } from "@/components/agenda/contenido";
import type { EstadoCalendario } from "@/lib/calendly";
import { FUENTES, type Fuente } from "@/lib/fuente";
import type { CompraGuardada, TramoEmbudo } from "@/lib/panel";
import { CLOSERS, MOTIVOS, TEMPERATURAS, TICKETS, enPesos, leerReserva, type Closer } from "./contenido";
import { cuentas, type Deuda } from "./dinero";
import type { Lead } from "./lead";
import { CopiarReporte } from "./CopiarReporte";
import { agendo, compro, vendido } from "./etapas";
import { closerDelPerfil, usePerfil } from "./perfil";
import { ALTO, Avatar, BOTON_CLARO, CAMPO, Vacio } from "./piezas";

const DIA = new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const NUMERO = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });

const sinAtender = (l: Lead) => l.estado === "nueva";
const cuantos = (leads: Lead[], cumple: (lead: Lead) => boolean) => leads.filter(cumple).length;
const dolares = (monto: number) => `USD ${NUMERO.format(monto)}`;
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

const VISTAS = { ventas: "Ventas", personas: "Las personas", origen: "De dónde vienen", agenda: "Agenda 500+" } as const;
type Vista = keyof typeof VISTAS;

/** The USD 500+ calendars as the server saw them when the page loaded (lib/calendly.ts), and today in Argentina. */
export type EstadoCola = { estados: EstadoCalendario[]; activo: number; hoy: string };

/** One question at a time: how much was sold and by whom, who the people are, where they come from and how full the agenda is. */
export function Metricas({
  leads: todos,
  embudo,
  compras,
  cola,
  hoy,
}: {
  leads: Lead[];
  embudo: TramoEmbudo[] | null;
  /** Sales and reservations whose email did not match any application. */
  compras: CompraGuardada[];
  cola: EstadoCola | null;
  /** Today in Argentina, «2026-12-24». */
  hoy: string;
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
      {/* With room, everything in one row. */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex w-full items-center justify-between gap-3 @6xl:contents">
          <h1 className="text-2xl font-semibold tracking-tight @6xl:mr-3">Métricas</h1>
          {/* A file, not a page: it must not be opened by the router. */}
          <a href="/equipo/planilla" download className={`${BOTON_CLARO} @6xl:order-last`}>
            <Download aria-hidden className="h-4 w-4" /> Descargar planilla
          </a>
        </div>
        <div role="group" aria-label="Qué mirar" className="grid w-full grid-cols-2 gap-1 @md:grid-cols-4 rounded-lg bg-slate-200/70 p-1 @2xl:mr-auto @2xl:w-auto">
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
        {vista !== "origen" && vista !== "agenda" && (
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

      {vista === "agenda" ? (
        <Agenda leads={todos} cola={cola} />
      ) : vista === "origen" ? (
        <DeDonde leads={todos} embudo={embudo ?? []} hoy={hoy} />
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

/* ---------- How much was sold, and by whom ---------- */

function Ventas({ leads, sueltas: pagos }: { leads: Lead[]; sueltas: CompraGuardada[] }) {
  // A reservation is not a sale yet: it is counted apart.
  const sueltas = pagos.filter((c) => !leerReserva(c.nivel));
  const total = leads.length;
  // People, not payments: whoever pays in two parts bought once.
  const sinFicha = new Set(sueltas.map((c) => c.email)).size;
  const compradores = leads.filter(compro);
  const compraron = compradores.length + sinFicha;
  const { facturacion, ventas, cobrado, reservas, deben } = cuentas(leads, pagos);
  const responden = demora(leads);
  const motivos = contar(leads, (l) => (l.motivo ? MOTIVOS[l.motivo] : undefined));
  const equipo = ([...Object.keys(CLOSERS), null] as (Closer | null)[])
    .map((id) => ({ id, suyos: leads.filter((l) => l.asignada === id) }))
    .filter(({ suyos }) => suyos.length > 0);

  return (
    <>
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="grid divide-y divide-slate-200 @2xl:grid-cols-3 @2xl:divide-x @2xl:divide-y-0">
          <Cifra titulo="Facturación" monto={facturacion}>
            {compraron === 0 ? "Todavía sin ventas" : `${compraron} ${compraron === 1 ? "persona compró" : "personas compraron"}`}
            {sinFicha > 0 && `, ${sinFicha} sin haber aplicado`}
            {ventas > 0 && facturacion > 0 && ` · ${dolares(facturacion / ventas)} en promedio`}
          </Cifra>
          <Cifra titulo="Cash collect" monto={cobrado}>
            Lo que ya entró, con cuotas y reservas
          </Cifra>
          <Cifra titulo="Reservas" monto={reservas.monto}>
            {reservas.personas === 0
              ? "Ninguna por completar"
              : `${reservas.personas} ${reservas.personas === 1 ? "persona reservó" : "personas reservaron"} · ${enPesos(reservas.pesos)}`}
          </Cifra>
        </div>
        {deben.length > 0 && <FaltaCompletar deben={deben} />}
      </section>

      <section className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 @2xl:p-6">
        <div>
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
        {responden && (
          <p className="text-sm text-slate-600">
            El equipo tarda <strong className="font-semibold text-slate-900">{responden}</strong> en responder
          </p>
        )}
      </section>

      <Columnas>
        <>
          {compradores.length > 0 && (
            <Tarjeta titulo="Quiénes compraron" nota="Con lo cobrado a cada persona. Tocá un nombre para abrir su ficha.">
              {/* Grows with every sale: past ~7 rows it scrolls inside the card. The padding gives back the room the rows' -mx-2 hover needs. */}
              <div className="-mx-2 -my-1 max-h-96 overflow-y-auto overscroll-contain px-2">
                <ul className="divide-y divide-slate-100">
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
              </div>
            </Tarjeta>
          )}

          {sueltas.length > 0 && (
            <Tarjeta titulo="Compras sin aplicación" nota="Pagaron con un mail que no está en ningún lead. Si sabés de quién es, abrí su ficha y tocá «Cerrar lead».">
              <ul className="max-h-72 space-y-2 overflow-y-auto overscroll-contain pr-1 text-sm">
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
              <Tabla columnas={["Closer", "Leads", "Sin atender", "Agendaron", "Compraron", "Facturación", "Cash collect"]}>
                {equipo.map(({ id, suyos }) => {
                  const faltan = cuantos(suyos, sinAtender);
                  const suyas = cuentas(suyos, []);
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
                        dolares(suyas.facturacion),
                        dolares(suyas.cobrado),
                      ]}
                    />
                  );
                })}
              </Tabla>
            </Tarjeta>
          )}

          {compraron > 0 && (
            <Tarjeta titulo="Qué se vendió">
              <Tabla columnas={["Ticket", "Ventas", "Cobrado"]}>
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

function Cifra({ titulo, monto, children }: { titulo: string; monto: number; children: ReactNode }) {
  return (
    <div className="min-w-0 p-5 @2xl:p-6">
      <h2 className="text-sm text-slate-600">{titulo}</h2>
      <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums @5xl:text-4xl">{dolares(monto)}</p>
      <p className="mt-2 text-sm text-slate-600">{children}</p>
    </div>
  );
}

/** Columns of «Falta completar» where there is room; below that each person takes two lines. */
const COLUMNAS_DEUDA = "@3xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.5fr)_6rem_6rem_6rem]";

/** Closed until tapped: everyone who still owes, the biggest debt first. */
function FaltaCompletar({ deben }: { deben: Deuda[] }) {
  const fila = `grid min-h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-0.5 px-5 py-2.5 @2xl:px-6 ${COLUMNAS_DEUDA}`;
  return (
    <details className="group border-t border-slate-200">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-5 text-sm font-medium text-blue-700 hover:bg-slate-50 @2xl:px-6 [&::-webkit-details-marker]:hidden">
        Falta completar: {deben.length} {deben.length === 1 ? "persona" : "personas"}
        <ChevronDown aria-hidden className="h-4 w-4 transition-transform group-open:rotate-180" />
      </summary>
      <div aria-hidden className={`hidden gap-x-4 border-t border-slate-100 px-6 py-2 text-sm text-slate-600 @3xl:grid ${COLUMNAS_DEUDA}`}>
        <span>Nombre</span>
        <span>Closer</span>
        <span>Ticket</span>
        <span className="text-right">Precio</span>
        <span className="text-right">Cobrado</span>
        <span className="text-right">Falta</span>
      </div>
      <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto overscroll-contain border-t border-slate-100 text-sm">
        {deben.map(({ clave, lead, nombre, ticket, precio, cobrado, falta }) => {
          const closer = lead?.asignada ? CLOSERS[lead.asignada] : lead ? "Sin asignar" : "Sin ficha";
          const que = ticket ? TICKETS[ticket].nombre : "Sin ticket";
          const debe = falta === null ? "Sin ticket" : dolares(falta);
          const contenido = (
            <>
              <span className={`min-w-0 font-medium [overflow-wrap:anywhere] ${lead ? "text-blue-700" : "text-slate-900"}`}>{nombre}</span>
              <span className="hidden @3xl:block">{closer}</span>
              <span className="hidden @3xl:block">{que}</span>
              <span className="hidden text-right tabular-nums @3xl:block">{precio === null ? "–" : dolares(precio)}</span>
              <span className="hidden text-right tabular-nums @3xl:block">{dolares(cobrado)}</span>
              <span className="text-right font-semibold tabular-nums">
                <span className="sr-only">Falta </span>
                {debe}
              </span>
              <span className="col-span-2 text-slate-600 @3xl:hidden">
                {closer} · {que} · cobrado {dolares(cobrado)}
                {precio !== null && ` de ${dolares(precio)}`}
              </span>
            </>
          );
          return (
            <li key={clave}>
              {lead ? (
                <Link href={`/equipo?lead=${lead.id}`} prefetch={false} className={`${fila} transition-colors hover:bg-slate-50`}>
                  {contenido}
                </Link>
              ) : (
                <div className={fila}>{contenido}</div>
              )}
            </li>
          );
        })}
      </ul>
    </details>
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

function DeDonde({ leads, embudo, hoy }: { leads: Lead[]; embudo: TramoEmbudo[]; hoy: string }) {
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
        <PorOrigen leads={leads} hoy={hoy} />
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

/* ---------- By origin (Instagram, webinar, other link, organic) ---------- */

/** The same numbers for a group of leads: how many applied, how much they could invest, who booked, who bought. */
function filaDeOrigen(suyos: Lead[]): ReactNode[] {
  const compraron = cuantos(suyos, compro);
  return [suyos.length, cuantos(suyos, (l) => !l.desde500), cuantos(suyos, (l) => l.desde500), cuantos(suyos, agendo), compraron, parte(compraron, suyos.length)];
}

const COLUMNAS_ORIGEN = ["Aplicaciones", "Menos de 500", "500 o más", "Llamadas agendadas", "Ventas", "Conversión"];

function PorOrigen({ leads, hoy }: { leads: Lead[]; hoy: string }) {
  const canales = (Object.keys(FUENTES) as Fuente[]).map((id) => ({ id, suyos: leads.filter((l) => l.canal === id) }));
  const piezas = contar(leads.filter((l) => l.canal === "instagram"), (l) => l.pieza).map(({ nombre }) => ({ nombre, suyos: leads.filter((l) => l.canal === "instagram" && l.pieza === nombre) }));
  if (leads.length === 0) return null;
  return (
    <>
      <Tarjeta titulo="Por origen" nota="Conversión: de cada 100 que aplicaron, cuántos compraron. «Llamadas agendadas» es quien reservó horario en Calendly.">
        <Tabla columnas={["Origen", ...COLUMNAS_ORIGEN]}>
          {canales.map(({ id, suyos }) => (
            <Fila key={id} titulo={FUENTES[id]} valores={filaDeOrigen(suyos)} />
          ))}
        </Tabla>
      </Tarjeta>
      <Tarjeta titulo="Reporte de Instagram" nota="Texto listo para pegar en WhatsApp: quiénes aplicaron, agendaron y compraron desde Instagram, por día de aplicación.">
        <CopiarReporte leads={leads} hoy={hoy} />
      </Tarjeta>
      {piezas.length > 0 && (
        <Tarjeta titulo="Instagram por pieza" nota="Bio, historias, mensajes directos… según el link que pusieron (/ir/instagram/…).">
          <Tabla columnas={["Pieza", ...COLUMNAS_ORIGEN]}>
            {piezas.map(({ nombre, suyos }) => (
              <Fila key={nombre} titulo={nombre} valores={filaDeOrigen(suyos)} />
            ))}
          </Tabla>
        </Tarjeta>
      )}
    </>
  );
}

/* ---------- Agenda of USD 500 or more ---------- */

function Agenda({ leads, cola }: { leads: Lead[]; cola: EstadoCola | null }) {
  if (!cola || cola.estados.length === 0)
    return (
      <div className="rounded-xl border border-slate-200 bg-white">
        <Vacio titulo="No hay calendarios en la cola" texto="Cuando se carguen en la web, acá se ve cuál está lleno y cuál recibe a la gente." />
      </div>
    );
  const { estados, activo, hoy } = cola;
  const todosLlenos = estados.every((e) => e.libres === 0);
  return (
    <div className="space-y-6">
      <Tarjeta
        titulo="Calendarios de 500 o más"
        nota={`Cada persona va al primero de la lista que todavía tiene horarios en los próximos ${DIAS_A_MIRAR} días. Cuando se llena, pasa al siguiente. Se actualiza cada unos minutos.`}
      >
        <ol className="-my-1 divide-y divide-slate-100">
          {estados.map((e, i) => {
            const suyos = leads.filter((l) => l.desde500 && l.asignada === e.closer);
            return (
              <li key={e.closer} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
                <span className="w-6 shrink-0 text-lg font-semibold tabular-nums text-slate-400">{i + 1}</span>
                <span className="min-w-0 grow">
                  <span className="flex flex-wrap items-center gap-2">
                    <Avatar closer={e.closer} conNombre />
                    {i === activo && <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-medium text-white">Activo ahora</span>}
                    {e.libres === 0 && <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-900">Llena</span>}
                  </span>
                  <span className="mt-1 block text-sm text-slate-600">
                    {e.sinClave
                      ? "Sin clave: no se puede ver si está llena"
                      : e.libres === null
                        ? "No se pudo consultar Calendly: se la toma como libre"
                        : `${NUMERO.format(e.libres)} ${e.libres === 1 ? "horario libre" : "horarios libres"} en los próximos ${DIAS_A_MIRAR} días`}
                  </span>
                </span>
                <span className="shrink-0 text-right text-sm text-slate-600">
                  <strong className="font-semibold text-slate-900 tabular-nums">{cuantos(suyos, (l) => l.dia === hoy)}</strong> aplicaciones hoy ·{" "}
                  <strong className="font-semibold text-slate-900 tabular-nums">{cuantos(suyos, (l) => l.minutos < 7 * 1440)}</strong> en 7 días
                </span>
              </li>
            );
          })}
        </ol>
        {todosLlenos && <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Todos están llenos: las personas nuevas van al último de la lista.</p>}
      </Tarjeta>
    </div>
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
