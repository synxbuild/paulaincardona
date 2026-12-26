"use client";

import { useEffect, useOptimistic, useState, useTransition, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCheck, Circle, Copy, ExternalLink, Mail, MessageCircle, MessageSquareReply, Sparkles } from "lucide-react";
import { agregarNota, guardarPrecio, guardarSeguimiento, leerPractica, marcarContacto, type Cambios, type DiaDePractica } from "@/app/equipo/acciones";
import { FUENTES } from "@/lib/fuente";
import type { CompraGuardada } from "@/lib/panel";
import { CampoMonto } from "./CampoMonto";
import { useLinkChat } from "./chat";
import { CerrarLead, Resultado, type Cierre } from "./CerrarLead";
import { CAMINOS, CLOSERS, ESTADOS, LARGO_NOTA_EQUIPO } from "./contenido";
import { cobradoDe, faltaDe, precioDe } from "./dinero";
import { montoEnCampo } from "./ingreso";
import type { Lead } from "./lead";
import { promptDe } from "./prompt";
import { PagosAMano, Reservas } from "./Reservas";
import { ALTO, Avatar, BOTON, BOTON_CLARO, CAMPO, Canal, Interes, Pastilla, Seccion } from "./piezas";

/** Everything about one lead: what to know before talking on the left, and what to do next on the right. */
export function FichaLead({
  lead,
  sueltas,
  siguiente,
}: {
  lead: Lead;
  /** Whop sales that match no lead: one of them can be hers, paid with another email. */
  sueltas: CompraGuardada[];
  siguiente: { cuantos: number; abrir: () => void } | null;
}) {
  const [cierre, setCierre] = useState<Cierre | null>(null);
  const porWhatsapp = lead.camino === "whatsapp";
  const pasar = (cuando: string) =>
    siguiente && (
      <button type="button" onClick={siguiente.abrir} className={`${BOTON_CLARO} ml-auto ${cuando}`}>
        Siguiente <span className="tabular-nums text-slate-500">{siguiente.cuantos}</span>
        <span className="sr-only">sin atender</span>
        <ArrowRight aria-hidden className="h-4 w-4" />
      </button>
    );

  return (
    <article className="@container relative min-h-0 overflow-y-auto overscroll-contain">
      <header className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
        <div className="mb-2 flex items-center lg:hidden">
          <button
            type="button"
            onClick={() => window.history.pushState(null, "", "/equipo")}
            className="-ml-2 inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-medium text-slate-600"
          >
            <ArrowLeft aria-hidden className="h-4 w-4" /> Todos los leads
          </button>
          {pasar("")}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="text-xl font-semibold tracking-tight [overflow-wrap:anywhere]">{lead.nombre}</h2>
          <Pastilla estado={lead.estado} />
          <Canal canal={lead.canal} />
          {pasar("max-lg:hidden")}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-slate-600">
          <span className="font-medium text-slate-900">{lead.inversion}</span>
          <Interes temperatura={lead.temperatura} />
          <span>{CAMINOS[lead.camino] ?? lead.camino}</span>
          <Avatar closer={lead.asignada} conNombre />
          <span>
            Aplicó el {lead.cuando} ({lead.hace})
          </span>
        </div>
        <Resultado lead={lead} onCorregir={setCierre} />
        <Reservas reservas={lead.reservas} />
        <PagosAMano lead={lead} />
        <Acciones lead={lead} onCerrar={() => setCierre("vendido")} />
      </header>
      <CerrarLead lead={lead} sueltas={sueltas} como={cierre} onSalir={() => setCierre(null)} />

      {/* Two columns on a wide screen. Below that, the order of a call: what they said, what to do, and then the detail. */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 p-3 sm:p-6 @min-[47rem]:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="contents @min-[47rem]:block @min-[47rem]:space-y-4">
          <div className="order-1">
            <Seccion titulo="Con sus palabras">
              <div className="space-y-5">
                {/* The gift asks what she wants apart, so there this answer is only about today. */}
                <Cita titulo={lead.r.deseo ? "Qué le pasa hoy y qué le impide avanzar" : "Qué quiere concretar y qué le frena"} texto={lead.r.dolor} fuerte />
                <Cita titulo="Qué quiere para su 2027" texto={lead.r.deseo} />
                <Cita titulo="Si en diciembre de 2027 todo sigue igual, se sentiría…" texto={lead.r.diciembre} />
              </div>
            </Seccion>
          </div>
          {lead.pasos.practica > 0 && (
            <div className="order-3">
              <Practica lead={lead} />
            </div>
          )}
          <div className="order-4">
            <Seccion titulo="Su perfil">
              <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                <Dato nombre="Quiere cambiar" valor={lead.r.area} detalle={lead.detalle.area} />
                <Dato nombre="Nivel de manifestación" valor={lead.r.nivel} detalle={lead.detalle.nivel} />
                <Dato nombre="Cree que necesita" valor={lead.r.falta} />
                <Dato nombre="Ya intentó" valor={lead.r.intentos} detalle={lead.compradora ? "Ya pagó por su crecimiento" : ""} />
                <Dato nombre="Sigue a Paula" valor={lead.r.sigue} />
                <Dato nombre="Invertiría en un año" valor={lead.inversion} />
                {lead.otras.map((x) => (
                  <Dato key={x.pregunta} nombre={x.pregunta} valor={x.respuesta} />
                ))}
              </dl>
            </Seccion>
          </div>
          <div className="order-3">
            <Historial lead={lead} />
          </div>
        </div>

        <div className="contents @min-[47rem]:block @min-[47rem]:space-y-4">
          <div className="order-2">
            <Seguimiento lead={lead} onCerrar={setCierre} />
          </div>
          <div className="order-5">
            <Recorrido lead={lead} porWhatsapp={porWhatsapp} />
          </div>
          <div className="order-6">
            <Seccion titulo="De dónde vino">
              <dl className="space-y-2 text-sm">
                <Renglon nombre="Origen" valor={lead.fuente} />
                <Renglon nombre="Canal" valor={lead.canal === "instagram" && lead.pieza !== "sin pieza" ? `${FUENTES.instagram} · ${lead.pieza}` : FUENTES[lead.canal]} />
                {lead.origen.map(([nombre, valor]) => (
                  <Renglon key={nombre} nombre={nombre} valor={valor} />
                ))}
              </dl>
            </Seccion>
          </div>
          <div className="order-7">
            <Seccion titulo="Contacto">
              <dl className="space-y-2 text-sm">
                <Renglon nombre="WhatsApp" valor={lead.telefono} />
                <Renglon nombre="Mail" valor={lead.email} />
                <Renglon nombre="Trato" valor={lead.trato} />
                <Renglon nombre="Código" valor={lead.codigo} />
              </dl>
            </Seccion>
          </div>
        </div>
      </div>
    </article>
  );
}

function Acciones({ lead, onCerrar }: { lead: Lead; onCerrar: () => void }) {
  const [marcando, marcar] = useTransition();
  const [falla, setFalla] = useState(false);
  const chat = useLinkChat(lead.chat);

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <a
        href={chat}
        target="_blank"
        rel="noreferrer"
        onClick={() => void marcarContacto(lead.id, "chat").catch(() => {})}
        className={`${BOTON} grow bg-emerald-700 text-white hover:bg-emerald-800 sm:grow-0`}
      >
        <MessageCircle aria-hidden className="h-4 w-4" /> Abrir WhatsApp
      </a>
      {!lead.pasos.escribio && (
        <button
          type="button"
          disabled={marcando}
          onClick={() =>
            marcar(async () => {
              setFalla(!(await marcarContacto(lead.id, "escribio").catch(() => false)));
            })
          }
          className={`${BOTON_CLARO} grow sm:grow-0`}
        >
          <MessageSquareReply aria-hidden className="h-4 w-4" /> {falla ? "No se guardó. Reintentar" : "Me escribió"}
        </button>
      )}
      {lead.estado !== "compro" && lead.estado !== "descartada" && (
        <button type="button" onClick={onCerrar} className={`${BOTON} grow bg-slate-900 text-white hover:bg-slate-700 sm:grow-0`}>
          <CheckCheck aria-hidden className="h-4 w-4" /> Cerrar lead
        </button>
      )}
      <Copiar texto={() => promptDe(lead)} Icono={Sparkles} title="Todo lo que contó, listo para pegar en ChatGPT, Claude o la que uses. Va sin apellido, teléfono ni mail.">
        Copiar para mi IA
      </Copiar>
      {lead.roadmap && (
        <>
          {/* «?equipo»: the team reading it does not count as the lead reading it. */}
          <a href={`${lead.roadmap}?equipo`} target="_blank" rel="noreferrer" className={BOTON_CLARO}>
            <ExternalLink aria-hidden className="h-4 w-4" /> Ver roadmap
          </a>
          <Copiar texto={() => lead.roadmap ?? ""} Icono={Copy}>
            Copiar link del roadmap
          </Copiar>
        </>
      )}
      <a href={`mailto:${lead.email}`} className={BOTON_CLARO}>
        <Mail aria-hidden className="h-4 w-4" /> Mail
      </a>
    </div>
  );
}

export function Copiar({ texto, Icono, title, children }: { texto: () => string; Icono: typeof Copy; title?: string; children: ReactNode }) {
  const [aviso, setAviso] = useState("");

  async function copiar() {
    let bien = true;
    try {
      await navigator.clipboard.writeText(texto());
    } catch {
      bien = false;
    }
    setAviso(bien ? "Copiado" : "No se pudo copiar");
    window.setTimeout(() => setAviso(""), 2500);
  }

  return (
    <button type="button" onClick={copiar} title={title} className={BOTON_CLARO}>
      {aviso === "Copiado" ? <Check aria-hidden className="h-4 w-4 text-emerald-700" /> : <Icono aria-hidden className="h-4 w-4" />}
      <span aria-live="polite">{aviso || children}</span>
    </button>
  );
}

function Cita({ titulo, texto, fuerte = false }: { titulo: string; texto?: string; fuerte?: boolean }) {
  if (!texto) return null;
  return (
    <div className={`border-l-2 pl-4 ${fuerte ? "border-rose-600" : "border-slate-300"}`}>
      <h4 className="text-sm text-slate-600">{titulo}</h4>
      <p className="mt-1 max-w-[65ch] text-base leading-relaxed text-slate-900 [overflow-wrap:anywhere]">{texto}</p>
    </div>
  );
}

function Dato({ nombre, valor, detalle = "" }: { nombre: string; valor?: string; detalle?: string }) {
  if (!valor) return null;
  return (
    <div>
      <dt className="text-sm text-slate-600">{nombre}</dt>
      <dd className="mt-0.5 font-medium text-slate-900 [overflow-wrap:anywhere]">
        {valor}
        {detalle && <span className="block text-sm font-normal text-slate-600">{detalle}</span>}
      </dd>
    </div>
  );
}

function Renglon({ nombre, valor }: { nombre: string; valor: string }) {
  return (
    <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3">
      <dt className="text-slate-600">{nombre}</dt>
      <dd className="text-slate-900 [overflow-wrap:anywhere]">{valor}</dd>
    </div>
  );
}

/**
 * What she writes in the daily practice of her roadmap. Read when the sheet opens, only for this lead. It never
 * goes in «Copiar para mi IA»: the roadmap tells her that only she and the team read it.
 */
export function Practica({ lead }: { lead: Lead }) {
  // Undefined while it loads, null if it could not be read.
  const [dias, setDias] = useState<DiaDePractica[] | null>();
  const [intento, setIntento] = useState(0);
  const [todos, setTodos] = useState(false);
  const { id, pasos } = lead;

  useEffect(() => {
    let vigente = true;
    leerPractica(id)
      .catch(() => null)
      .then((leidos) => {
        if (vigente) setDias(leidos);
      });
    return () => {
      vigente = false;
    };
  }, [id, pasos.practica, intento]);

  return (
    <Seccion titulo="Su práctica diaria" accion={<p className="text-sm text-slate-600">Solo para el equipo</p>}>
      {dias === undefined && (
        <p role="status" className="text-sm text-slate-600">
          Cargando…
        </p>
      )}
      {dias === null && (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p className="text-sm font-medium text-red-700">No se pudo leer lo que escribió.</p>
          <button
            type="button"
            onClick={() => {
              setDias(undefined);
              setIntento((n) => n + 1);
            }}
            className={BOTON_CLARO}
          >
            Probar de nuevo
          </button>
        </div>
      )}
      {dias?.length === 0 && <p className="text-sm text-slate-600">Por ahora no tiene nada escrito.</p>}
      {dias && dias.length > 0 && (
        <>
          <ol className="space-y-6">
            {(todos ? dias : dias.slice(-1)).map(({ dia, notas }) => (
              <li key={dia}>
                <h4 className="text-sm font-semibold text-slate-900">Día {dia}</h4>
                <dl className="mt-2 space-y-3 border-l-2 border-slate-300 pl-4">
                  {notas.map(({ momento, pregunta, texto }) => (
                    <div key={momento}>
                      <dt className="text-sm text-slate-600">
                        {momento} · {pregunta}
                      </dt>
                      <dd className="mt-0.5 max-w-[65ch] whitespace-pre-wrap leading-relaxed text-slate-900 [overflow-wrap:anywhere]">{texto}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ol>
          {dias.length > 1 && (
            <button type="button" onClick={() => setTodos(!todos)} className={`${BOTON_CLARO} mt-4`}>
              {todos ? "Ver solo el último" : `Ver los ${dias.length} días`}
            </button>
          )}
        </>
      )}
    </Seccion>
  );
}

/** What the team decides about the lead. Every field saves by itself. */
function Seguimiento({ lead, onCerrar }: { lead: Lead; onCerrar: (como: Cierre) => void }) {
  const [actual, adelantar] = useOptimistic(
    { estado: lead.estado as string, asignada: lead.asignada ?? "", proximo: lead.proximo?.campo ?? "" },
    (previo, cambios: Cambios) => ({ ...previo, ...cambios }),
  );
  const [guardando, guardar] = useTransition();
  const [aviso, setAviso] = useState<"" | "guardado" | "error">("");

  function cambiar(cambios: Cambios) {
    setAviso("");
    guardar(async () => {
      adelantar(cambios);
      const bien = (await guardarSeguimiento(lead.id, cambios).catch(() => "fallo" as const)) === "bien";
      setAviso(bien ? "guardado" : "error");
    });
  }

  return (
    <Seccion
      titulo="Seguimiento"
      accion={
        <p role="status" className={`text-sm ${aviso === "error" ? "font-medium text-red-700" : "text-slate-600"}`}>
          {guardando ? "Guardando…" : aviso === "error" ? "No se guardó. Probá de nuevo." : aviso === "guardado" ? "Guardado" : ""}
        </p>
      }
    >
      <div className="space-y-3">
        <Campo nombre="Estado">
          {/* The two endings ask what was sold or why not. */}
          <Opciones
            valor={actual.estado}
            opciones={ESTADOS}
            onCambio={(estado) => (estado === "compro" ? onCerrar("vendido") : estado === "descartada" ? onCerrar("no-avanza") : cambiar({ estado }))}
          />
        </Campo>
        {(actual.estado === "pago" || actual.estado === "compro" || lead.pagado !== null) && <Plata lead={lead} />}
        <Campo nombre="Closer">
          <Opciones valor={actual.asignada} opciones={CLOSERS} vacia="Sin asignar" onCambio={(asignada) => cambiar({ asignada })} />
        </Campo>
        <Campo nombre="Próximo contacto o llamada (hora de Argentina)">
          <Confirmable key={actual.proximo} tipo="datetime-local" valor={actual.proximo} onGuardar={(proximo) => cambiar({ proximo })} />
        </Campo>
        {lead.proximo && lead.proximo.urgencia !== "despues" && (
          <p className="text-sm font-medium text-red-700">{lead.proximo.urgencia === "hoy" ? "Es hoy." : "Ya pasó la fecha."}</p>
        )}
      </div>
    </Seccion>
  );
}

const USD = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });

/** The agreed price, which is typed, next to what came in and what is missing, which come from her payments. */
function Plata({ lead }: { lead: Lead }) {
  // Only what is saved rebuilds the field: after a failure, what was typed stays there.
  const precio = montoEnCampo(lead.precio);
  const [guardando, guardar] = useTransition();
  const [falla, setFalla] = useState("");
  const sinAcordar = precioDe({ ...lead, precio: null });
  const falta = faltaDe(lead);

  function cambiar(nuevo: string) {
    setFalla("");
    guardar(async () => {
      const resultado = await guardarPrecio(lead.id, nuevo).catch(() => "fallo" as const);
      if (resultado === "sin-migrar") setFalla("No se guardó: falta correr supabase/aplicaciones.sql en Supabase. Avisale a quien administra el panel.");
      else if (resultado === "fallo") setFalla("No se guardó. Revisá el monto y probá de nuevo.");
    });
  }

  return (
    <div>
      <Campo nombre="Precio de la venta, en USD">
        <Confirmable key={precio} tipo="monto" valor={precio} onGuardar={cambiar} placeholder={sinAcordar === null ? "Por ejemplo: 777" : USD.format(sinAcordar)} />
      </Campo>
      <p role="status" className={`text-sm ${falla ? "mt-1 font-medium text-red-700" : guardando ? "mt-1 text-slate-600" : "sr-only"}`}>
        {guardando ? "Guardando…" : falla}
      </p>
      <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm">
        <div className="flex gap-1.5">
          <dt className="text-slate-600">Cobrado</dt>
          <dd className="font-semibold tabular-nums">USD {USD.format(cobradoDe(lead))}</dd>
        </div>
        {falta !== null && falta > 0 && (
          <div className="flex gap-1.5">
            <dt className="text-slate-600">Falta</dt>
            <dd className="font-semibold tabular-nums text-amber-800">USD {USD.format(falta)}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}

function Campo({ nombre, children }: { nombre: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm text-slate-600">{nombre}</span>
      <span className="mt-1 block">{children}</span>
    </label>
  );
}

function Opciones({ valor, opciones, vacia, onCambio }: { valor: string; opciones: Record<string, string>; vacia?: string; onCambio: (valor: string) => void }) {
  return (
    <select value={valor} onChange={(e) => onCambio(e.target.value)} className={`${CAMPO} ${ALTO}`}>
      {vacia && <option value="">{vacia}</option>}
      {Object.entries(opciones).map(([id, nombre]) => (
        <option key={id} value={id}>
          {nombre}
        </option>
      ))}
    </select>
  );
}

/** A field that is typed: it saves with its button or with Enter, never halfway through writing. */
function Confirmable({ tipo, valor, placeholder, onGuardar }: { tipo: "monto" | "datetime-local"; valor: string; placeholder?: string; onGuardar: (valor: string) => void }) {
  const [texto, setTexto] = useState(valor);
  const comun = {
    placeholder,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && texto !== valor) onGuardar(texto);
    },
    className: `${CAMPO} ${ALTO} min-w-0`,
  };
  return (
    <span className="flex gap-2">
      {tipo === "monto" ? <CampoMonto {...comun} valor={texto} onCambio={setTexto} /> : <input {...comun} type={tipo} value={texto} onChange={(e) => setTexto(e.target.value)} />}
      {texto !== valor && (
        <button type="button" onClick={() => onGuardar(texto)} className={`${BOTON} shrink-0 bg-blue-600 text-white hover:bg-blue-700`}>
          Guardar
        </button>
      )}
    </span>
  );
}

/** How far the lead got, step by step: what the web saw, and what only the closer can tell. */
function Recorrido({ lead, porWhatsapp }: { lead: Lead; porWhatsapp: boolean }) {
  const { pasos } = lead;
  const lista: [string, string, string?][] = [
    ["Completó el formulario", lead.cuando],
    ...((porWhatsapp || pasos.whatsapp
      ? [
          ["Abrió WhatsApp", pasos.whatsapp],
          ["Escribió", pasos.escribio, "Marcalo con «Me escribió»"],
        ]
      : [["Vio el calendario", pasos.calendario]]) as [string, string, string?][]),
    ...((!porWhatsapp || pasos.agendo ? [["Agendó la llamada", pasos.agendo]] : []) as [string, string][]),
    // Only who asked for the gift has a roadmap.
    ...((lead.roadmap
      ? [
          ["Abrió su roadmap", pasos.roadmap && (pasos.visitas > 1 ? `${pasos.visitas} días` : pasos.roadmap)],
          ["Terminó de leerlo", pasos.termino],
          ["Escribió en su práctica", pasos.practica > 0 ? `${pasos.practica} ${pasos.practica === 1 ? "día" : "días"}` : ""],
        ]
      : []) as [string, string][]),
    ...((pasos.firma ? [["Firmó su decisión", pasos.firma]] : []) as [string, string][]),
    ...((pasos.pdf ? [["Guardó el PDF", pasos.pdf]] : []) as [string, string][]),
    ...lead.reservas.slice(-1).map((r): [string, string] => ["Reservó su lugar", r.cuando]),
    ["Compró", pasos.compro || (lead.estado === "compro" ? "Sí" : "")],
  ];

  return (
    <Seccion titulo="Recorrido">
      <ol className="space-y-2.5 text-sm">
        {lista.map(([nombre, cuando, ayuda]) => (
          <li key={nombre} className="flex items-start gap-2.5">
            {cuando ? <Check aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" strokeWidth={2.5} /> : <Circle aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />}
            <span className={cuando ? "text-slate-900" : "text-slate-500"}>
              {nombre}
              {!cuando && <span className="sr-only">: todavía no</span>}
              {!cuando && ayuda && <span className="block text-xs">{ayuda}</span>}
            </span>
            <span className="ml-auto shrink-0 pl-2 text-right text-xs tabular-nums leading-5 text-slate-500">{cuando}</span>
          </li>
        ))}
      </ol>
      {pasos.roadmap && (
        <div className="mt-4 border-t border-slate-100 pt-3">
          <p className="flex justify-between text-sm text-slate-600">
            Leyó de su roadmap <span className="font-medium tabular-nums text-slate-900">{pasos.leido} %</span>
          </p>
          <span aria-hidden className="mt-1.5 block h-2 overflow-hidden rounded-full bg-[#cce3fd]">
            <span className="block h-full rounded-full bg-[#257de0]" style={{ width: `${pasos.leido}%` }} />
          </span>
        </div>
      )}
    </Seccion>
  );
}

function Historial({ lead }: { lead: Lead }) {
  const [texto, setTexto] = useState("");
  const [guardando, guardar] = useTransition();
  const [falla, setFalla] = useState(false);

  function enviar() {
    const nota = texto;
    setFalla(false);
    guardar(async () => {
      const bien = await agregarNota(lead.id, nota).catch(() => false);
      setFalla(!bien);
      // What was written while it was saving stays.
      if (bien) setTexto((actual) => (actual === nota ? "" : actual));
    });
  }

  return (
    <Seccion titulo="Notas e historial">
      <label className="block">
        <span className="sr-only">Nota nueva</span>
        <textarea
          rows={3}
          maxLength={LARGO_NOTA_EQUIPO}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Qué hablaron, qué objeción puso, qué quedó pendiente…"
          className={`${CAMPO} py-2.5 leading-relaxed`}
        />
      </label>
      <div className="mt-2 flex items-center gap-3">
        <button type="button" onClick={enviar} disabled={!texto.trim() || guardando} className={`${BOTON} bg-blue-600 text-white hover:bg-blue-700`}>
          {guardando ? "Guardando…" : "Guardar nota"}
        </button>
        {falla && (
          <p role="alert" className="text-sm font-medium text-red-700">
            No se guardó. Probá de nuevo.
          </p>
        )}
      </div>
      <ol className="mt-5 space-y-4 border-t border-slate-100 pt-4">
        {lead.historial.map((h, i) => (
          <li key={lead.historial.length - i} className="text-sm">
            <p className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="text-slate-900">
                {h.texto}
              </span>
              <span className="text-xs tabular-nums text-slate-500">{h.cuando}</span>
            </p>
            {h.nota && <p className="mt-1.5 max-w-[65ch] whitespace-pre-wrap rounded-lg bg-amber-50 px-3 py-2 leading-relaxed text-slate-900 [overflow-wrap:anywhere]">{h.nota}</p>}
          </li>
        ))}
      </ol>
    </Seccion>
  );
}
