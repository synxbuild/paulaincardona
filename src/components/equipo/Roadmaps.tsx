"use client";

import { useDeferredValue, useEffect, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, ArrowLeft, Check, Circle, Copy, ExternalLink, Search, Send } from "lucide-react";
import { PREGUNTAS_ROADMAP } from "@/components/aplicar/preguntas";
import { leerMailerLite, reenviarDesdePanel, type EstadoMailerLite } from "@/app/equipo/roadmaps/acciones";
import { Copiar, Practica } from "./FichaLead";
import type { Lead } from "./lead";
import { ALTO, Avatar, BOTON, BOTON_CLARO, CAMPO, Seccion, Vacio } from "./piezas";
import { ESTADOS_ROADMAP, FILTROS_ROADMAP, abrio, contar, enFiltro, estadoDe, fallo, motivoDelFallo, perfilDe, type Conversion, type EstadoRoadmap, type FiltroRoadmap } from "./entrega-roadmap";

/** Without asking the server again: the request is already here. */
const abrirPedido = (id: string) => window.history.pushState(null, "", `/equipo/roadmaps?pedido=${id}`);

/** Lower case and without accents, so «Maria» finds «María». */
const plano = (texto: string) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function coincide(lead: Lead, palabras: string[]) {
  const datos = plano([lead.nombre, lead.email].join(" "));
  if (palabras.every((p) => datos.includes(p))) return true;
  const numeros = palabras.join("").replace(/\D/g, "");
  return numeros.length >= 4 && lead.telefono.replace(/\D/g, "").includes(numeros);
}

/**
 * Who asked for the gift roadmap: the list on the left and the request on the right; on the phone, one at a time.
 * «conversiones»: what each request did after the roadmap (applied, bought), by the id of the request.
 */
export function Roadmaps({ pedidos, conversiones, completo }: { pedidos: Lead[]; conversiones: Record<string, Conversion>; completo: boolean }) {
  const id = useSearchParams().get("pedido");
  const abierto = pedidos.find((l) => l.id === id) ?? null;
  const [filtro, setFiltro] = useState<FiltroRoadmap>("todos");
  const [texto, setTexto] = useState("");
  const palabras = plano(useDeferredValue(texto)).split(/\s+/).filter(Boolean);
  const visibles = pedidos.filter((l) => enFiltro(l, filtro, conversiones[l.id]) && coincide(l, palabras));
  const cuentas = contar(pedidos, conversiones);
  const porcentaje = (n: number) => (cuentas.pedidos > 0 ? `${Math.round((n / cuentas.pedidos) * 100)} %` : "");

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className={`shrink-0 border-b border-slate-200 bg-white ${abierto ? "max-lg:hidden" : ""}`}>
      <dl className="grid grid-cols-4 sm:grid-cols-8">
        {(
          [
            // The first five add up: every request is in exactly one of the four after «Pedidos».
            ["Pedidos", cuentas.pedidos, ""],
            ["Lo abrieron", cuentas.abrieron, "Abrirlo prueba que el mail llegó"],
            ["Enviado, sin abrir", cuentas.enviados, "MailerLite recibió el envío y todavía no lo abrió"],
            ["Sin registro", cuentas.sinRegistro, "Pedidos de antes del 23/12, cuando no se anotaba el envío. Mirá «En MailerLite» en la ficha"],
            ["Fallaron", cuentas.fallaron, "El mail no salió o no se pudo armar el link"],
            ["Leyeron 50 %+", cuentas.leyeron, ""],
            ["Terminaron", cuentas.terminaron, ""],
            ["Practican", cuentas.practican, ""],
          ] as const
        ).map(([nombre, cuantos, ayuda], i) => (
          <div key={nombre} title={ayuda || undefined} className={`px-1 py-2 text-center sm:px-3 ${i === 5 ? "sm:border-l sm:border-slate-200" : ""}`}>
            <dd className="text-lg font-semibold leading-tight tabular-nums text-slate-900">{cuantos}</dd>
            <dt className="text-[11px] leading-tight text-slate-600 sm:text-xs">{nombre}</dt>
          </div>
        ))}
      </dl>
      {/* After the roadmap: what she did next. Not part of the sum above; each is a share of the requests. */}
      <dl className="grid grid-cols-4 border-t border-slate-100 bg-slate-50/70 sm:grid-cols-8">
        <dt className="col-span-4 px-3 pt-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 sm:self-center sm:pt-0">Después del roadmap</dt>
        {(
          [
            ["Tocaron aplicar", cuentas.tocaron, "Tocaron «Quiero aplicar» al final de su roadmap. Se anota desde el 23/12; también cuenta a quien aplicó por ese link"],
            ["WhatsApp", cuentas.whatsapp, "Abrieron WhatsApp desde su roadmap"],
            ["Aplicaron", cuentas.aplicaron, "Aplicaron al programa después de pedir el roadmap, con el mismo mail"],
            ["Compraron", cuentas.compraron, "Pagaron el programa (Whop o a mano), con el lead que aplicó o con este mismo pedido"],
          ] as const
        ).map(([nombre, cuantos, ayuda]) => (
          <div key={nombre} title={ayuda} className="px-1 pb-2 pt-1 text-center sm:px-3">
            <dd className="text-lg font-semibold leading-tight tabular-nums text-slate-900">
              {cuantos} <span className="text-[11px] font-normal text-slate-500">{porcentaje(cuantos)}</span>
            </dd>
            <dt className="text-[11px] leading-tight text-slate-600 sm:text-xs">{nombre}</dt>
          </div>
        ))}
      </dl>
      </div>

      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-[minmax(0,1fr)] lg:grid-cols-[24rem_minmax(0,1fr)]">
        <div className={`@container min-h-0 flex-col border-r border-slate-200 bg-white ${abierto ? "hidden lg:flex" : "flex"}`}>
          <div className="flex shrink-0 gap-2 p-3">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Buscar por nombre, mail o teléfono</span>
              <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar" className={`${CAMPO} ${ALTO} pl-9`} />
            </label>
            <label className="w-36 shrink-0 @md:w-48">
              <span className="sr-only">Estado de la entrega</span>
              <select
                value={filtro}
                onChange={(e) => setFiltro(e.target.value as FiltroRoadmap)}
                className={`${CAMPO} ${ALTO} ${filtro !== "todos" ? "border-blue-600 bg-blue-50 font-medium text-blue-800" : ""}`}
              >
                {FILTROS_ROADMAP.map(([cual, nombre]) => (
                  <option key={cual} value={cual}>
                    {nombre}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {visibles.length > 0 ? (
            <ul className="relative min-h-0 grow divide-y divide-slate-100 overflow-y-auto overscroll-contain border-t border-slate-100">
              {visibles.map((lead) => (
                <Fila key={lead.id} lead={lead} abierto={lead === abierto} />
              ))}
              {!completo && <li className="p-4 text-sm text-slate-600">Se muestran los 1.000 más nuevos. Los anteriores están en Supabase.</li>}
            </ul>
          ) : (
            <Vacio
              titulo={pedidos.length === 0 ? "Todavía no hay pedidos" : "No hay pedidos acá"}
              texto={pedidos.length === 0 ? "Cuando alguien pida su roadmap de regalo, aparece acá solo." : "Probá con otra búsqueda u otro estado."}
            />
          )}
        </div>

        {abierto ? (
          <FichaRoadmap key={abierto.id} lead={abierto} conversion={conversiones[abierto.id]} />
        ) : (
          <div className="hidden items-center justify-center lg:flex">
            <Vacio titulo="Elegí un pedido" texto="Acá vas a ver sus respuestas, si el mail salió y cuánto leyó de su roadmap." />
          </div>
        )}
      </div>
    </div>
  );
}

export function Chip({ estado }: { estado: EstadoRoadmap }) {
  const { nombre, color } = ESTADOS_ROADMAP[estado];
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${color}`}>{nombre}</span>;
}

const dias = (n: number) => `${n} ${n === 1 ? "día" : "días"}`;

function Fila({ lead, abierto }: { lead: Lead; abierto: boolean }) {
  const { pasos } = lead;
  return (
    <li className="[contain-intrinsic-size:auto_6rem] [content-visibility:auto]">
      <a
        href={`/equipo/roadmaps?pedido=${lead.id}`}
        aria-current={abierto ? "true" : undefined}
        onClick={(e) => {
          // Ctrl or the wheel still open another tab.
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          abrirPedido(lead.id);
        }}
        className="block border-l-2 border-transparent px-4 py-3 transition-colors hover:bg-slate-50 aria-[current]:border-blue-600 aria-[current]:bg-blue-50/60"
      >
        <span className="flex items-baseline justify-between gap-3">
          <span className="truncate font-medium text-slate-900">{lead.nombre}</span>
          <span className="shrink-0 text-xs tabular-nums text-slate-500">{lead.cuando}</span>
        </span>
        <span className="mt-0.5 block truncate text-sm text-slate-600">{perfilDe(lead) || "Sin perfil"}</span>
        <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-600">
          <Chip estado={estadoDe(lead)} />
          {estadoDe(lead) === "fallo" && <span className="min-w-0 max-w-full truncate text-red-700">{motivoDelFallo(lead)}</span>}
          {abrio(lead) && <span className="tabular-nums">Leyó {pasos.leido} %</span>}
          {pasos.practica > 0 && <span className="tabular-nums">Practicó {dias(pasos.practica)}</span>}
          {lead.asignada && (
            <span className="ml-auto">
              <Avatar closer={lead.asignada} />
            </span>
          )}
        </span>
      </a>
    </li>
  );
}

/** One request: what she answered, what happened to her mail and her roadmap, and what the team can do. */
function FichaRoadmap({ lead, conversion }: { lead: Lead; conversion: Conversion }) {
  return (
    <article className="@container relative min-h-0 overflow-y-auto overscroll-contain">
      <header className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
        <button
          type="button"
          onClick={() => window.history.pushState(null, "", "/equipo/roadmaps")}
          className="-ml-2 mb-2 inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-medium text-slate-600 lg:hidden"
        >
          <ArrowLeft aria-hidden className="h-4 w-4" /> Todos los pedidos
        </button>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="text-xl font-semibold tracking-tight [overflow-wrap:anywhere]">{lead.nombre}</h2>
          <Chip estado={estadoDe(lead)} />
        </div>
        {estadoDe(lead) === "fallo" && <p className="mt-1 text-sm font-medium text-red-700 [overflow-wrap:anywhere]">Motivo: {motivoDelFallo(lead)}</p>}
        {estadoDe(lead) === "sin-registro" && <p className="mt-1 text-sm text-slate-600">Es de antes de que se anotara el envío. En «En MailerLite» se ve si llegó a estar.</p>}
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-slate-600">
          <span className="font-medium text-slate-900">{perfilDe(lead) || "Sin perfil"}</span>
          <Avatar closer={lead.asignada} conNombre />
          <span>
            Lo pidió el {lead.cuando} ({lead.hace})
          </span>
        </div>
        <Acciones lead={lead} />
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 p-3 sm:p-6 @min-[47rem]:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          <Respuestas lead={lead} />
          {lead.pasos.practica > 0 && <Practica lead={lead} />}
        </div>
        <div className="space-y-4">
          <Entrega lead={lead} />
          <ConversionDelPedido lead={lead} conversion={conversion} />
          <EnMailerLite id={lead.id} />
          <Seccion titulo="Contacto">
            <dl className="space-y-2 text-sm">
              {(
                [
                  ["WhatsApp", lead.telefono],
                  ["Mail", lead.email],
                ] as const
              ).map(([nombre, valor]) => (
                <div key={nombre} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3">
                  <dt className="text-slate-600">{nombre}</dt>
                  <dd className="text-slate-900 [overflow-wrap:anywhere]">{valor}</dd>
                </div>
              ))}
            </dl>
          </Seccion>
        </div>
      </div>
    </article>
  );
}

function Acciones({ lead }: { lead: Lead }) {
  const [enviando, enviar] = useTransition();
  const [resultado, setResultado] = useState<{ ok: true } | { ok: false; motivo: string } | null>(null);

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2">
        {lead.roadmap && (
          <>
            {/* «?equipo»: the team reading it does not count as the lead reading it. */}
            <a href={`${lead.roadmap}?equipo`} target="_blank" rel="noreferrer" className={BOTON_CLARO}>
              <ExternalLink aria-hidden className="h-4 w-4" /> Ver roadmap
            </a>
            <Copiar texto={() => lead.roadmap ?? ""} Icono={Copy}>
              Copiar link
            </Copiar>
          </>
        )}
        <button
          type="button"
          disabled={!lead.roadmap || enviando}
          title={lead.roadmap ? "MailerLite lo manda como mucho una vez cada 24 horas por persona" : "No tiene link para reenviar"}
          onClick={() =>
            enviar(async () => {
              setResultado(null);
              setResultado(await reenviarDesdePanel(lead.id).catch(() => ({ ok: false as const, motivo: "no se pudo pedir" })));
            })
          }
          className={`${BOTON} bg-slate-900 text-white hover:bg-slate-700`}
        >
          <Send aria-hidden className="h-4 w-4" /> {enviando ? "Reenviando…" : "Reenviar roadmap"}
        </button>
      </div>
      <p role="status" className={`mt-2 text-sm ${resultado && !resultado.ok ? "font-medium text-red-700" : "text-slate-600"}`}>
        {!lead.roadmap && "No se pudo armar su link: no hay nada para reenviar."}
        {resultado?.ok && "Pedido. En unos minutos le llega el mail."}
        {resultado && !resultado.ok && `No se pudo reenviar: ${resultado.motivo}.`}
      </p>
    </div>
  );
}

function Respuestas({ lead }: { lead: Lead }) {
  return (
    <Seccion titulo="Sus respuestas">
      <ol className="space-y-5">
        {PREGUNTAS_ROADMAP.map((p, i) => (
          <li key={p.id} className="border-l-2 border-slate-300 pl-4">
            <h4 className="text-sm text-slate-600">
              {i + 1}. {lead.preguntas[p.id] ?? p.titulo}
            </h4>
            <p className={`mt-1 max-w-[65ch] text-base leading-relaxed [overflow-wrap:anywhere] ${lead.r[p.id] ? "text-slate-900" : "text-slate-500"}`}>{lead.r[p.id] || "Sin respuesta"}</p>
          </li>
        ))}
      </ol>
    </Seccion>
  );
}

type Paso = { nombre: string; cuando: string; mal?: boolean; ayuda?: string };

/** The mail and what she did with it, step by step. */
function Entrega({ lead }: { lead: Lead }) {
  const { pasos, envios } = lead;
  const mail = envios.find((e) => e.tipo === "mail");
  const reenvios = envios.filter((e) => e.tipo === "reenvio");
  const lista: Paso[] = [
    { nombre: "Pidió el roadmap", cuando: lead.cuando },
    mail
      ? mail.ok
        ? { nombre: "Mail enviado", cuando: mail.cuando, ayuda: "MailerLite lo recibió y lo manda" }
        : { nombre: `El mail falló: ${mail.motivo}`, cuando: mail.cuando, mal: true }
      : !lead.roadmap
        ? { nombre: "No se pudo armar su link", cuando: "", mal: true }
        : { nombre: "Mail enviado", cuando: abrio(lead) ? "Llegó" : "", ayuda: abrio(lead) ? "" : "Sin registro: es de antes de que se anotara" },
    ...reenvios.map(
      (e): Paso => ({ nombre: e.ok ? `Reenvío${e.equipo ? " del equipo" : " pedido por ella"}` : `El reenvío falló: ${e.motivo}`, cuando: e.cuando, mal: !e.ok }),
    ),
    { nombre: "Abrió su roadmap", cuando: pasos.roadmap && (pasos.visitas > 1 ? `${dias(pasos.visitas)}` : pasos.roadmap) },
    { nombre: "Terminó de leerlo", cuando: pasos.termino },
    { nombre: "Escribió en su práctica", cuando: pasos.practica > 0 ? dias(pasos.practica) : "" },
    ...(pasos.firma ? [{ nombre: "Firmó su decisión", cuando: pasos.firma }] : []),
    ...(pasos.pdf ? [{ nombre: "Guardó el PDF", cuando: pasos.pdf }] : []),
  ];

  return (
    <Seccion titulo="Entrega y lectura">
      <ol className="space-y-2.5 text-sm">
        {lista.map(({ nombre, cuando, mal, ayuda }, i) => (
          <li key={`${i}-${nombre}`} className="flex items-start gap-2.5">
            {mal ? (
              <AlertTriangle aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
            ) : cuando ? (
              <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" strokeWidth={2.5} />
            ) : (
              <Circle aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
            )}
            <span className={mal ? "font-medium text-red-700" : cuando ? "text-slate-900" : "text-slate-500"}>
              {nombre}
              {!cuando && !mal && <span className="sr-only">: todavía no</span>}
              {ayuda && <span className="block text-xs font-normal text-slate-500">{ayuda}</span>}
            </span>
            <span className="ml-auto shrink-0 pl-2 text-right text-xs tabular-nums leading-5 text-slate-500">{cuando}</span>
          </li>
        ))}
      </ol>
      {abrio(lead) && (
        <div className="mt-4 border-t border-slate-100 pt-3">
          <p className="flex justify-between text-sm text-slate-600">
            Leyó de su roadmap <span className="font-medium tabular-nums text-slate-900">{pasos.leido} %</span>
          </p>
          <span aria-hidden className="mt-1.5 block h-2 overflow-hidden rounded-full bg-[#cce3fd]">
            <span className="block h-full rounded-full bg-[#257de0]" style={{ width: `${pasos.leido}%` }} />
          </span>
        </div>
      )}
      {fallo(lead) && !abrio(lead) && <p className="mt-4 border-t border-slate-100 pt-3 text-sm text-red-700">El mail no llegó a salir. Probá con «Reenviar roadmap» o mandale el link por WhatsApp.</p>}
    </Seccion>
  );
}

/** What she did after the roadmap: the «Quiero aplicar» tap, WhatsApp, her application and the sale, with the link to her program lead. */
function ConversionDelPedido({ lead, conversion }: { lead: Lead; conversion: Conversion }) {
  const { pasos } = lead;
  // The request itself can be a lead of the program once the team contacts her: it is her lead too.
  const programa = conversion.programa ?? (lead.programa ? lead.id : null);
  const lista: Paso[] = [
    { nombre: "Tocó «Quiero aplicar»", cuando: pasos.tocoAplicar || (conversion.viaLink ? "Por su link" : ""), ayuda: "Se anota desde el 23/12" },
    { nombre: "Abrió WhatsApp desde el roadmap", cuando: pasos.whatsappRoadmap },
    { nombre: "Aplicó al programa", cuando: conversion.aplico },
    { nombre: "Compró", cuando: conversion.compro },
  ];
  return (
    <Seccion titulo="Conversión">
      <ol className="space-y-2.5 text-sm">
        {lista.map(({ nombre, cuando, ayuda }) => (
          <li key={nombre} className="flex items-start gap-2.5">
            {cuando ? <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" strokeWidth={2.5} /> : <Circle aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />}
            <span className={cuando ? "text-slate-900" : "text-slate-500"}>
              {nombre}
              {!cuando && <span className="sr-only">: todavía no</span>}
              {!cuando && ayuda && <span className="block text-xs font-normal text-slate-500">{ayuda}</span>}
            </span>
            <span className="ml-auto shrink-0 pl-2 text-right text-xs tabular-nums leading-5 text-slate-500">{cuando}</span>
          </li>
        ))}
      </ol>
      {conversion.antes && <p className="mt-3 text-sm text-slate-600">Ya había aplicado al programa antes de pedir el roadmap, así que no cuenta como conversión.</p>}
      {programa && (
        <p className="mt-3 border-t border-slate-100 pt-3 text-sm text-slate-600">
          {programa === lead.id ? "El equipo ya la tiene como lead del programa." : "También aplicó al programa."}{" "}
          <a href={`/equipo?lead=${programa}`} className="font-medium text-blue-700 underline-offset-2 hover:underline">
            Ver su lead
          </a>
        </p>
      )}
    </Seccion>
  );
}

const ESTADOS_MAILERLITE: Record<string, string> = {
  active: "Activo",
  unsubscribed: "Se dio de baja",
  unconfirmed: "Sin confirmar",
  bounced: "Rebotó: el mail no existe o no recibe",
  junk: "Marcado como spam",
};

/** What MailerLite says about her right now. Asked when the request opens, never kept. */
function EnMailerLite({ id }: { id: string }) {
  // Undefined while it loads.
  const [datos, setDatos] = useState<EstadoMailerLite>();
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let vigente = true;
    leerMailerLite(id)
      .catch((): EstadoMailerLite => ({ estado: "error", motivo: "no contestó" }))
      .then((leidos) => {
        if (vigente) setDatos(leidos);
      });
    return () => {
      vigente = false;
    };
  }, [id, intento]);

  const s = datos?.estado === "ok" ? datos.suscriptor : null;
  return (
    <Seccion titulo="En MailerLite" accion={<p className="text-sm text-slate-600">En vivo</p>}>
      {datos === undefined && (
        <p role="status" className="text-sm text-slate-600">
          Consultando…
        </p>
      )}
      {datos?.estado === "no-esta" && <p className="text-sm text-slate-900">MailerLite no tiene a esta persona: el mail nunca salió desde ahí.</p>}
      {datos?.estado === "error" && (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p className="text-sm font-medium text-red-700">No se pudo consultar ({datos.motivo}).</p>
          <button
            type="button"
            onClick={() => {
              setDatos(undefined);
              setIntento((n) => n + 1);
            }}
            className={BOTON_CLARO}
          >
            Probar de nuevo
          </button>
        </div>
      )}
      {s && (
        <dl className="space-y-2 text-sm">
          {(
            [
              ["Estado", s.estado ? (ESTADOS_MAILERLITE[s.estado] ?? s.estado) : null],
              ["Mails enviados", s.enviados],
              ["Aperturas", s.aperturas],
              ["Clics", s.clics],
            ] as const
          ).flatMap(([nombre, valor]) =>
            valor === null ? [] : [
              <div key={nombre} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3">
                <dt className="text-slate-600">{nombre}</dt>
                <dd className={`text-slate-900 ${typeof valor === "number" ? "tabular-nums" : ""}`}>{valor}</dd>
              </div>,
            ],
          )}
        </dl>
      )}
    </Seccion>
  );
}
