"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BookOpen, CalendarCheck, CalendarClock, MessageCircle, Search, SlidersHorizontal, X } from "lucide-react";
import { PREGUNTAS } from "@/components/aplicar/preguntas";
import { CLOSERS, ESTADOS, TEMPERATURAS, esCloser, type Closer, type Estado, type Miembro } from "./contenido";
import { FichaLead } from "./FichaLead";
import type { Lead } from "./lead";
import { ALTO, Avatar, CAMPO, Interes, Pastilla, Vacio } from "./piezas";

type Vista = "todos" | "hoy" | Estado;
type Filtros = { inversion: string; temperatura: string; area: string; fuente: string };
const SIN_FILTROS: Filtros = { inversion: "", temperatura: "", area: "", fuente: "" };

/** In the order they are worked. */
const VISTAS: [Vista, string][] = [["todos", "Todos"], ["hoy", "Para hoy"], ...(Object.entries(ESTADOS) as [Estado, string][])];

const paraHoy = (lead: Lead) => lead.proximo !== null && lead.proximo.urgencia !== "despues";
const enVista = (lead: Lead, vista: Vista) => (vista === "todos" ? true : vista === "hoy" ? paraHoy(lead) : lead.estado === vista);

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

/**
 * The closers' screen: the list on the left and the lead on the right; on the phone, one at a time. The
 * open lead goes in the address by its id (never the name), so «back» works and it can be shared.
 */
export function Leads({ leads, quien, completo }: { leads: Lead[]; quien: Miembro; completo: boolean }) {
  const id = useSearchParams().get("lead");
  const abierto = leads.find((l) => l.id === id) ?? null;
  // A closer starts with the leads that are theirs.
  const [closer, setCloser] = useState<Closer | "" | "nadie">(() => (esCloser(quien) ? quien : ""));
  const [vista, setVista] = useState<Vista>("todos");
  const [filtros, setFiltros] = useState(SIN_FILTROS);
  const [orden, setOrden] = useState<"nuevos" | "interes">("nuevos");
  const [verFiltros, setVerFiltros] = useState(false);
  const [texto, setTexto] = useState("");
  const palabras = plano(useDeferredValue(texto)).split(/\s+/).filter(Boolean);

  const fuentes = useMemo(() => [...new Set(leads.map((l) => l.fuente))].sort(), [leads]);
  const activos = Object.values(filtros).filter(Boolean).length;

  const base = leads.filter(
    (l) =>
      (closer === "" || (closer === "nadie" ? l.asignada === null : l.asignada === closer)) &&
      (!filtros.inversion || l.inversion === filtros.inversion) &&
      (!filtros.temperatura || l.temperatura === filtros.temperatura) &&
      (!filtros.area || l.r.area === filtros.area) &&
      (!filtros.fuente || l.fuente === filtros.fuente) &&
      coincide(l, palabras),
  );
  const visibles = base.filter((l) => enVista(l, vista));
  if (orden === "interes") visibles.sort((a, b) => b.puntos / b.maximo - a.puntos / a.maximo);
  // Searching by name: the person goes before whoever just wrote that word.
  if (palabras.length > 0) visibles.sort((a, b) => Number(esElla(b, palabras)) - Number(esElla(a, palabras)));
  // And she shows up even if another closer has her.
  const enOtros = palabras.length > 0 && visibles.length === 0 ? leads.filter((l) => coincide(l, palabras)) : [];

  const cuantos = (c: Closer | "nadie") => leads.filter((l) => (c === "nadie" ? l.asignada === null : l.asignada === c)).length;
  const limpiar = () => {
    setCloser("");
    setVista("todos");
    setFiltros(SIN_FILTROS);
  };

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] lg:grid-cols-[24rem_minmax(0,1fr)]">
      <div className={`min-h-0 flex-col border-r border-slate-200 bg-white ${abierto ? "hidden lg:flex" : "flex"}`}>
        <div className="space-y-2 p-3 pb-2">
          <label className="relative block">
            <span className="sr-only">Buscar leads</span>
            <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Nombre, teléfono, mail, código o palabra"
              className={`${CAMPO} ${ALTO} pl-9`}
            />
          </label>
          <div className="flex gap-2">
            <label className="min-w-0 grow">
              <span className="sr-only">Closer</span>
              <select value={closer} onChange={(e) => setCloser(e.target.value as typeof closer)} className={`${CAMPO} ${ALTO}`}>
                <option value="">Todos los closers ({leads.length})</option>
                {(Object.entries(CLOSERS) as [Closer, string][]).map(([id, nombre]) => (
                  <option key={id} value={id}>
                    {id === quien ? `Mis leads (${cuantos(id)})` : `${nombre} (${cuantos(id)})`}
                  </option>
                ))}
                <option value="nadie">Sin asignar ({cuantos("nadie")})</option>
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
              Filtros{activos ? ` (${activos})` : ""}
            </button>
          </div>
          <div id="mas-filtros" hidden={!verFiltros} className="space-y-2 rounded-lg bg-slate-50 p-3">
            <div className="grid grid-cols-2 gap-2">
              <Filtro nombre="Inversión" valor={filtros.inversion} opciones={opcionesDe("inversion")} onCambio={(inversion) => setFiltros({ ...filtros, inversion })} />
              <Filtro nombre="Área" valor={filtros.area} opciones={opcionesDe("area")} onCambio={(area) => setFiltros({ ...filtros, area })} />
              <Filtro
                nombre="Interés"
                valor={filtros.temperatura}
                opciones={Object.entries(TEMPERATURAS)}
                onCambio={(temperatura) => setFiltros({ ...filtros, temperatura })}
              />
              <Filtro nombre="Origen" valor={filtros.fuente} opciones={fuentes} onCambio={(fuente) => setFiltros({ ...filtros, fuente })} />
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

        <div role="group" aria-label="Estado" className="relative flex shrink-0 gap-1.5 overflow-x-auto border-b border-slate-200 px-3 pb-3 [scrollbar-width:none]">
          {VISTAS.map(([id, nombre]) => (
            <button
              key={id}
              type="button"
              aria-pressed={vista === id}
              onClick={() => setVista(id)}
              className="min-h-10 shrink-0 whitespace-nowrap rounded-full border border-slate-200 px-3 text-sm text-slate-700 transition-colors hover:bg-slate-50 aria-pressed:border-slate-900 aria-pressed:bg-slate-900 aria-pressed:text-white sm:min-h-8"
            >
              {nombre} <span className="tabular-nums opacity-70">{base.filter((l) => enVista(l, id)).length}</span>
            </button>
          ))}
        </div>

        {visibles.length > 0 ? (
          <ul className="relative min-h-0 grow divide-y divide-slate-100 overflow-y-auto overscroll-contain">
            {visibles.map((lead) => (
              <Fila key={lead.id} lead={lead} abierto={lead === abierto} />
            ))}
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
                <Vacio titulo="No hay leads acá" texto={palabras.length > 0 ? "Nadie coincide con esa búsqueda." : "Probá con otro estado o sacá los filtros."} />
                <button type="button" onClick={limpiar} className="mx-auto -mt-12 block min-h-11 px-4 text-sm font-medium text-blue-700">
                  Ver todos
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {abierto ? (
        <FichaLead key={abierto.id} lead={abierto} />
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
  return (
    <li>
      <a
        href={`/equipo?lead=${lead.id}`}
        aria-current={abierto ? "true" : undefined}
        onClick={(e) => {
          // Ctrl or the wheel still open another tab.
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          // Without asking the server again: the lead is already here.
          window.history.pushState(null, "", `/equipo?lead=${lead.id}`);
        }}
        className="block border-l-2 border-transparent px-4 py-3 transition-colors hover:bg-slate-50 aria-[current]:border-blue-600 aria-[current]:bg-blue-50/60"
      >
        <span className="flex items-baseline justify-between gap-3">
          <span className="truncate font-medium text-slate-900">{lead.nombre}</span>
          <span className="shrink-0 text-xs tabular-nums text-slate-500">{lead.cuando}</span>
        </span>
        <span className="mt-0.5 line-clamp-1 text-sm text-slate-600">{lead.r.dolor}</span>
        <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-600">
          <Pastilla estado={lead.estado} />
          <span>{lead.inversion}</span>
          <Interes temperatura={lead.temperatura} />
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
