"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BookOpen, CalendarCheck, CalendarClock, MessageCircle, Search, SlidersHorizontal, X } from "lucide-react";
import { PREGUNTAS } from "@/components/aplicar/preguntas";
import { FUENTES } from "@/lib/fuente";
import type { CompraGuardada } from "@/lib/panel";
import { cierreDe } from "./CerrarLead";
import { CLOSERS, ESTADOS, TEMPERATURAS, TICKETS, enPesos, type Estado } from "./contenido";
import { FichaLead } from "./FichaLead";
import { reservaDe, type Lead } from "./lead";
import { closerDelPerfil, leToca, usePerfil } from "./perfil";
import { ALTO, Avatar, BOTON, CAMPO, Canal, Interes, Pastilla, Vacio } from "./piezas";
import { TicketDeReserva } from "./Reservas";

const SIN_CLOSER = "nadie";

type Vista = "todos" | "hoy" | "reservas" | "roadmap" | Estado;
type Filtros = { closer: string; inversion: string; temperatura: string; fuente: string; canal: string; llego: string };
const SIN_FILTROS: Filtros = { closer: "", inversion: "", temperatura: "", fuente: "", canal: "", llego: "" };

/** The four that are looked at all day, always in sight. */
const VISTAS: [Vista, string][] = [
  ["todos", "Todos"],
  ["hoy", "Para hoy"],
  ["compro", "Compraron"],
  ["reservas", "Reservaron"],
];
/** The rest, in the order they are worked. */
const OTRAS_VISTAS: [Vista, string][] = [...(Object.entries(ESTADOS) as [Estado, string][]).filter(([id]) => id !== "compro"), ["roadmap", "Solo roadmap"]];

const paraHoy = (lead: Lead) => lead.proximo !== null && lead.proximo.urgencia !== "despues";
/** Who only asked for the gift has a tab of her own: the others are for who applied. */
const enVista = (lead: Lead, vista: Vista) =>
  !lead.programa || vista === "roadmap" ? !lead.programa && vista === "roadmap" : vista === "todos" ? true : vista === "hoy" ? paraHoy(lead) : vista === "reservas" ? lead.reservas.length > 0 : lead.estado === vista;

/** After this many minutes without an answer, the waiting time turns red. */
const ESPERA_LARGA = 30;
const CALOR = { caliente: 0, tibia: 1, fria: 2 } as const;

/** Who is still waiting for the team, in the order to answer: the most interested, and then whoever waited longest. */
const porAtender = (leads: Lead[]) =>
  leads.filter((l) => l.programa && l.estado === "nueva").sort((a, b) => CALOR[a.temperatura] - CALOR[b.temperatura] || a.fecha.localeCompare(b.fecha));

/** Without asking the server again: the lead is already here. */
const abrirLead = (id: string) => window.history.pushState(null, "", `/equipo?lead=${id}`);

/** Lower case and without accents, so «Maria» finds «María». */
const plano = (texto: string) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Is this the person they are looking for? Every word has to be there: «lopez ana» finds «Ana López». */
function esElla(lead: Lead, palabras: string[]) {
  const datos = plano([lead.nombre, lead.email, lead.codigo].join(" "));
  if (palabras.every((p) => datos.includes(p))) return true;
  const numeros = palabras.join("").replace(/\D/g, "");
  return numeros.length >= 4 && lead.telefono.replace(/\D/g, "").includes(numeros);
}

/** Also what they wrote, from the start of each word: «deudas» brings everyone who talks about that, «ana» does not bring «semana». */
function loDice(lead: Lead, palabras: string[]) {
  const dicho = ` ${plano([lead.nombre, lead.r.dolor, lead.r.deseo, lead.r.diciembre].join(" ")).replace(/[^\p{L}\p{N}]+/gu, " ")}`;
  return palabras.every((p) => dicho.includes(` ${p}`));
}

const coincide = (lead: Lead, palabras: string[]) => esElla(lead, palabras) || loDice(lead, palabras);

const opcionesDe = (id: string) => {
  const pregunta = PREGUNTAS.find((p) => p.id === id);
  return pregunta && pregunta.tipo !== "abierta" ? pregunta.opciones.map((o) => o.texto) : [];
};

/** Investment filter option that groups every answer sent to a call instead of WhatsApp: USD 500 or more. */
const DESDE_500 = "desde-500";
const INVERSION = PREGUNTAS.find((p) => p.id === "inversion");
const DE_500_O_MAS = INVERSION && INVERSION.tipo !== "abierta" ? INVERSION.opciones.filter((o) => o.camino && o.camino !== "whatsapp").map((o) => o.texto) : [];
const OPCIONES_INVERSION: (string | [string, string])[] = [[DESDE_500, "USD 500 o más"], ...opcionesDe("inversion")];
/** How far they got after the form: opened the WhatsApp chat, booked the call, or neither. */
const LLEGO: Record<string, [string, (lead: Lead) => boolean]> = {
  whatsapp: ["Abrió WhatsApp", (l) => Boolean(l.pasos.whatsapp)],
  llamada: ["Agendó la llamada", (l) => Boolean(l.pasos.agendo)],
  ninguno: ["Ni WhatsApp ni llamada", (l) => !l.pasos.whatsapp && !l.pasos.agendo],
};
const OPCIONES_LLEGO: [string, string][] = Object.entries(LLEGO).map(([id, [texto]]) => [id, texto]);
const invierte = (inversion: string, filtro: string) => !filtro || (filtro === DESDE_500 ? DE_500_O_MAS.includes(inversion) : inversion === filtro);

/**
 * The closers' screen: the list on the left and the lead on the right; on the phone, one at a time. The
 * open lead goes in the address by its id (never the name), so «back» works and it can be shared.
 */
export function Leads({ leads, sueltas, completo }: { leads: Lead[]; sueltas: CompraGuardada[]; completo: boolean }) {
  const id = useSearchParams().get("lead");
  const abierto = leads.find((l) => l.id === id) ?? null;
  const [vista, setVista] = useState<Vista>("todos");
  const [filtros, setFiltros] = useState(SIN_FILTROS);
  const [orden, setOrden] = useState<"nuevos" | "interes">("nuevos");
  const [verFiltros, setVerFiltros] = useState(false);
  const [texto, setTexto] = useState("");
  // Closers see their own leads first; everyone can see all of them.
  const mio = closerDelPerfil(usePerfil());
  const [verTodos, setVerTodos] = useState(false);
  const soloMios = mio !== null && !verTodos;
  const alcance = soloMios ? leads.filter((l) => leToca(l, mio)) : leads;
  const cola = porAtender(alcance);
  // After the open one, so going through them without answering does not jump back and forth between two.
  const lugar = abierto ? cola.indexOf(abierto) : -1;
  const siguientes = [...cola.slice(lugar + 1), ...cola.slice(0, Math.max(lugar, 0))];
  const palabras = plano(useDeferredValue(texto)).split(/\s+/).filter(Boolean);

  const fuentes = useMemo(() => [...new Set(leads.map((l) => l.fuente))].sort(), [leads]);
  const activos = Object.entries(filtros).filter(([cual, valor]) => valor && !(soloMios && cual === "closer")).length;

  const base = alcance.filter(
    (l) =>
      (soloMios || !filtros.closer || (l.asignada ?? SIN_CLOSER) === filtros.closer) &&
      invierte(l.inversion, filtros.inversion) &&
      (!filtros.temperatura || l.temperatura === filtros.temperatura) &&
      (!filtros.fuente || l.fuente === filtros.fuente) &&
      (!filtros.canal || l.canal === filtros.canal) &&
      (!filtros.llego || Boolean(LLEGO[filtros.llego]?.[1](l))) &&
      coincide(l, palabras),
  );
  const visibles = base.filter((l) => enVista(l, vista));
  if (orden === "interes") visibles.sort((a, b) => b.puntos / b.maximo - a.puntos / a.maximo);
  // Searching by name: the person goes before whoever just wrote that word.
  if (palabras.length > 0) visibles.sort((a, b) => Number(esElla(b, palabras)) - Number(esElla(a, palabras)));
  // And she shows up even if the filters leave her out.
  const enOtros = palabras.length > 0 && visibles.length === 0 ? leads.filter((l) => coincide(l, palabras)) : [];

  // They paid with an email that is in no lead: they have no closer, so the whole team sees them.
  const sinFicha = sueltas.flatMap((c) => reservaDe(c) ?? []).filter((r) => palabras.every((p) => plano(r.email).includes(p)));
  const reservasSueltas = vista === "reservas" ? sinFicha : [];

  const cuantosEn = (cual: Vista) => base.filter((l) => enVista(l, cual)).length + (cual === "reservas" ? sinFicha.length : 0);
  const otra = OTRAS_VISTAS.some(([cual]) => cual === vista) ? vista : "";

  const limpiar = () => {
    setVista("todos");
    setFiltros(SIN_FILTROS);
    setVerTodos(true);
  };

  return (
    <div className="grid min-h-0 min-w-0 flex-1 grid-cols-[minmax(0,1fr)] lg:grid-cols-[22rem_minmax(0,1fr)] xl:grid-cols-[clamp(24rem,100%-50rem,34rem)_minmax(0,1fr)]">
      <div className={`@container min-h-0 flex-col border-r border-slate-200 bg-white ${abierto ? "hidden lg:flex" : "flex"}`}>
        <div className="space-y-2 p-3 pb-2">
          {mio && (
            <div role="group" aria-label="De quién" className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  [false, "Mis leads", leads.filter((l) => l.programa && leToca(l, mio)).length],
                  [true, "Todo el equipo", leads.filter((l) => l.programa).length],
                ] as const
              ).map(([todos, nombre, cuantos]) => (
                <button
                  key={nombre}
                  type="button"
                  aria-pressed={verTodos === todos}
                  onClick={() => setVerTodos(todos)}
                  className="min-h-10 rounded-md text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 aria-pressed:bg-white aria-pressed:text-slate-900 aria-pressed:shadow-sm sm:min-h-8"
                >
                  {nombre} <span className="tabular-nums opacity-70">{cuantos}</span>
                </button>
              ))}
            </div>
          )}
          {cola.length > 0 && (
            <div className="flex items-center gap-3 rounded-lg bg-blue-50 py-2 pl-3 pr-2">
              <p className="min-w-0 grow text-sm font-medium text-slate-900">
                {cola.length} sin atender
                <span className="block text-xs font-normal text-slate-600">El que más espera: {cola.reduce((a, b) => (b.fecha < a.fecha ? b : a)).hace}</span>
              </p>
              {siguientes.length > 0 && (
                <button type="button" onClick={() => abrirLead(siguientes[0].id)} title="Primero los de más interés" className={`${BOTON} shrink-0 bg-blue-600 text-white hover:bg-blue-700`}>
                  Atender
                </button>
              )}
            </div>
          )}
          <div className="flex gap-2">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Buscar por nombre, mail o teléfono</span>
              <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                placeholder="Buscar"
                className={`${CAMPO} ${ALTO} pl-9`}
              />
            </label>
            <label className="w-32 shrink-0 @md:w-40">
              <span className="sr-only">Estado</span>
              <select
                value={otra}
                onChange={(e) => setVista((e.target.value || "todos") as Vista)}
                className={`${CAMPO} ${ALTO} ${otra ? "border-blue-600 bg-blue-50 font-medium text-blue-800" : ""}`}
              >
                <option value="">Estado</option>
                {OTRAS_VISTAS.map(([cual, nombre]) => (
                  <option key={cual} value={cual}>
                    {nombre} ({cuantosEn(cual)})
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              aria-expanded={verFiltros}
              aria-controls="mas-filtros"
              onClick={() => setVerFiltros(!verFiltros)}
              className={`${ALTO} inline-flex items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors ${activos ? "border-blue-600 bg-blue-50 text-blue-800" : "border-slate-300 text-slate-700 hover:bg-slate-50"}`}
            >
              <SlidersHorizontal aria-hidden className="h-4 w-4" />
              <span className="@max-md:sr-only">Filtros</span>
              {activos > 0 && <span className="tabular-nums">{activos}</span>}
            </button>
          </div>
          <div id="mas-filtros" hidden={!verFiltros} className="space-y-2 rounded-lg bg-slate-50 p-3">
            <div className="grid grid-cols-2 gap-2">
              <Filtro nombre="Inversión" valor={filtros.inversion} opciones={OPCIONES_INVERSION} onCambio={(inversion) => setFiltros({ ...filtros, inversion })} />
              <Filtro
                nombre="Interés"
                valor={filtros.temperatura}
                opciones={Object.entries(TEMPERATURAS)}
                onCambio={(temperatura) => setFiltros({ ...filtros, temperatura })}
              />
              {!soloMios && (
                <Filtro
                  nombre="Closer"
                  valor={filtros.closer}
                  opciones={[...Object.entries(CLOSERS), [SIN_CLOSER, "Sin asignar"]]}
                  onCambio={(closer) => setFiltros({ ...filtros, closer })}
                />
              )}
              <Filtro nombre="Canal" valor={filtros.canal} opciones={Object.entries(FUENTES)} onCambio={(canal) => setFiltros({ ...filtros, canal })} />
              <Filtro nombre="Origen" valor={filtros.fuente} opciones={fuentes} onCambio={(fuente) => setFiltros({ ...filtros, fuente })} />
              <Filtro nombre="Después del formulario" valor={filtros.llego} opciones={OPCIONES_LLEGO} onCambio={(llego) => setFiltros({ ...filtros, llego })} />
            </div>
            <div className="flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm text-slate-600">
                Orden
                <select
                  value={orden}
                  onChange={(e) => setOrden(e.target.value as typeof orden)}
                  className="min-h-11 rounded-lg border border-slate-300 bg-white px-2 text-base text-slate-900 sm:min-h-9 sm:text-sm"
                >
                  <option value="nuevos">Más nuevos primero</option>
                  <option value="interes">Más interés primero</option>
                </select>
              </label>
              {activos > 0 && (
                <button type="button" onClick={() => setFiltros(SIN_FILTROS)} className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-blue-700 sm:min-h-9">
                  <X aria-hidden className="h-4 w-4" /> Quitar
                </button>
              )}
            </div>
          </div>
        </div>

        <div role="group" aria-label="Qué leads ver" className="grid shrink-0 grid-cols-4 gap-1.5 border-b border-slate-200 px-3 pb-3">
          {VISTAS.map(([id, nombre]) => (
            <button
              key={id}
              type="button"
              aria-pressed={vista === id}
              onClick={() => setVista(id)}
              className="min-w-0 rounded-lg border border-slate-200 px-1 py-1.5 text-center text-xs text-slate-600 transition-colors hover:bg-slate-50 aria-pressed:border-slate-900 aria-pressed:bg-slate-900 aria-pressed:text-white"
            >
              <span className="block text-base font-semibold leading-tight tabular-nums">{cuantosEn(id)}</span> {nombre}
            </button>
          ))}
        </div>

        {visibles.length + reservasSueltas.length > 0 ? (
          <ul className="relative min-h-0 grow divide-y divide-slate-100 overflow-y-auto overscroll-contain">
            {visibles.map((lead) => (
              <Fila key={lead.id} lead={lead} abierto={lead === abierto} />
            ))}
            {reservasSueltas.length > 0 && (
              <li className="p-4">
                <p className="text-sm font-medium text-slate-900">Reservaron sin completar el formulario</p>
                <p className="mt-0.5 text-sm text-slate-600">O pagaron con otro mail. Si sabés de quién es, abrí su ficha, tocá «Cerrar lead» y elegí el pago.</p>
                <ul className="mt-3 space-y-3">
                  {reservasSueltas.map((r) => (
                    <li key={r.pago} className="rounded-lg bg-cyan-50 p-3 text-sm text-cyan-950">
                      <p className="font-medium [overflow-wrap:anywhere]">{r.email}</p>
                      <p className="mb-3 mt-0.5">
                        {enPesos(r.pesos)} · {r.cuando}
                      </p>
                      <TicketDeReserva {...r} />
                    </li>
                  ))}
                </ul>
              </li>
            )}
            {!completo && <li className="p-4 text-sm text-slate-600">Se muestran los 1.000 más nuevos. Los anteriores están en Supabase.</li>}
          </ul>
        ) : enOtros.length > 0 ? (
          <div className="min-h-0 grow overflow-y-auto">
            <p className="bg-slate-50 px-4 py-3 text-sm text-slate-600">Con los filtros de arriba no hay nadie. En el resto de los leads:</p>
            <ul className="divide-y divide-slate-100">
              {enOtros.map((lead) => (
                <Fila key={lead.id} lead={lead} abierto={lead === abierto} />
              ))}
            </ul>
          </div>
        ) : (
          <div className="grow">
            {leads.length === 0 ? (
              <Vacio titulo="Todavía no hay leads" texto="Cuando alguien complete el formulario, aparece acá solo." />
            ) : (
              <>
                <Vacio titulo="No hay leads acá" texto={palabras.length > 0 ? "Nadie coincide con esa búsqueda." : soloMios && alcance.length === 0 ? "Todavía no tenés ninguno asignado." : "Probá con otro estado o sacá los filtros."} />
                <button type="button" onClick={limpiar} className="mx-auto -mt-12 block min-h-11 px-4 text-sm font-medium text-blue-700">
                  Ver todos
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {abierto ? (
        <FichaLead key={abierto.id} lead={abierto} sueltas={sueltas} siguiente={siguientes.length > 0 ? { cuantos: siguientes.length, abrir: () => abrirLead(siguientes[0].id) } : null} />
      ) : (
        <div className="hidden items-center justify-center lg:flex">
          <Vacio titulo="Elegí un lead" texto="Acá vas a ver qué le duele, qué quiere, de dónde vino y en qué quedó." />
        </div>
      )}
    </div>
  );
}

function Filtro({ nombre, valor, opciones, onCambio }: { nombre: string; valor: string; opciones: (string | [string, string])[]; onCambio: (valor: string) => void }) {
  return (
    <label className="block min-w-0">
      <span className="text-xs text-slate-600">{nombre}</span>
      <select value={valor} onChange={(e) => onCambio(e.target.value)} className={`${CAMPO} ${ALTO} mt-1`}>
        <option value="">Todos</option>
        {opciones.map((opcion) => {
          const [id, texto] = typeof opcion === "string" ? [opcion, opcion] : opcion;
          return (
            <option key={id} value={id}>
              {texto}
            </option>
          );
        })}
      </select>
    </label>
  );
}

/** One lead in the list: who, how much, what hurts and how far they got. */
function Fila({ lead, abierto }: { lead: Lead; abierto: boolean }) {
  const { pasos, proximo } = lead;
  const cierre = cierreDe(lead);
  const reservado = lead.reservas.reduce((suma, r) => suma + r.pesos, 0);
  const para = lead.reservas.find((r) => r.ticket)?.ticket;
  return (
    <li className="[contain-intrinsic-size:auto_7.5rem] [content-visibility:auto]">
      <a
        href={`/equipo?lead=${lead.id}`}
        aria-current={abierto ? "true" : undefined}
        onClick={(e) => {
          // Ctrl or the wheel still open another tab.
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          abrirLead(lead.id);
        }}
        className="block border-l-2 border-transparent px-4 py-3 transition-colors hover:bg-slate-50 aria-[current]:border-blue-600 aria-[current]:bg-blue-50/60"
      >
        <span className="flex items-baseline justify-between gap-3">
          <span className="truncate font-medium text-slate-900">{lead.nombre}</span>
          {lead.estado === "nueva" ? (
            <span className={`shrink-0 text-xs font-medium tabular-nums ${lead.minutos >= ESPERA_LARGA ? "text-red-700" : "text-slate-700"}`}>{lead.hace}</span>
          ) : (
            <span className="shrink-0 text-xs tabular-nums text-slate-500">{lead.cuando}</span>
          )}
        </span>
        <span className="mt-0.5 line-clamp-1 text-sm text-slate-600">{lead.r.dolor}</span>
        <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-600">
          <Pastilla estado={lead.estado} />
          <Canal canal={lead.canal} />
          {/* Once closed, what she bought (or why not) matters more than what she said she would invest. */}
          {cierre ? (
            <span className="font-medium text-slate-900">{cierre}</span>
          ) : reservado > 0 ? (
            <span className="font-medium text-slate-900">{["Reservó " + enPesos(reservado), para && TICKETS[para].nombre].filter(Boolean).join(" · ")}</span>
          ) : (
            <>
              {lead.programa && <span>{lead.inversion}</span>}
              {lead.programa ? <Interes temperatura={lead.temperatura} /> : <span>Pidió el roadmap</span>}
            </>
          )}
          <span className="ml-auto flex items-center gap-2 text-slate-500">
            {proximo && proximo.urgencia !== "despues" && <Senal Icono={CalendarClock} texto={proximo.urgencia === "hoy" ? "Contacto para hoy" : "Contacto vencido"} color="text-red-700" />}
            {pasos.whatsapp && <Senal Icono={MessageCircle} texto="Abrió WhatsApp" color="text-emerald-700" />}
            {pasos.agendo && <Senal Icono={CalendarCheck} texto="Agendó" color="text-violet-700" />}
            {pasos.roadmap && <Senal Icono={BookOpen} texto={`Leyó ${pasos.leido} % de su roadmap`} color="text-slate-600" />}
            <Avatar closer={lead.asignada} />
          </span>
        </span>
      </a>
    </li>
  );
}

function Senal({ Icono, texto, color }: { Icono: typeof Search; texto: string; color: string }) {
  return (
    <span title={texto} className={color}>
      <Icono aria-hidden className="h-4 w-4" />
      <span className="sr-only">{texto}</span>
    </span>
  );
}
