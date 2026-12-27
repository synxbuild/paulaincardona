"use client";

import { useDeferredValue, useEffect, useRef, useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { uploadPresigned } from "@vercel/blob/client";
import { AlertTriangle, ArrowLeft, Ban, Check, Circle, ClipboardList, Copy, ExternalLink, Link2, MessageCircle, Search, Send, Upload, UserPlus } from "lucide-react";
import { agregarAlumna, bloquearLink, enviarPorMail, guardarAudio, guardarGuion, leerDetalle, marcarEnviada, marcarRevisada, type Resultado } from "@/app/equipo/hipnosis/acciones";
import { TICKETS } from "./contenido";
import { Copiar } from "./FichaLead";
import {
  FILTROS,
  LARGO_GUION,
  PESO_MAXIMO_AUDIO,
  TICKETS_CON_HIPNOSIS,
  datosParaGuion,
  porRevisar,
  prioritaria,
  respuestasLegibles,
  saludEnPalabras,
  type AlumnaPanel,
  type DetalleHipnosis,
  type EstadoHipnosis,
  type Filtro,
} from "./hipnosis";
import { ALTO, Avatar, BOTON, BOTON_CLARO, CAMPO, Seccion, Vacio } from "./piezas";

const CUANDO = new Intl.DateTimeFormat("es-AR", { timeZone: "America/Argentina/Buenos_Aires", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const escribir = (fecha: string | null | undefined) => (fecha ? CUANDO.format(new Date(fecha)) : "");

/** Without asking the server again: she is already here. */
const abrir = (id: string) => window.history.pushState(null, "", `/equipo/hipnosis?alumna=${id}`);

const plano = (texto: string) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

type Mails = { audio: boolean; formulario: boolean };

export function PanelHipnosis({ alumnas, sinTabla, incompleta, mails }: { alumnas: AlumnaPanel[]; sinTabla: boolean; incompleta: boolean; mails: Mails }) {
  const id = useSearchParams().get("alumna");
  const abierta = alumnas.find((a) => a.id === id) ?? null;
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [texto, setTexto] = useState("");
  const palabras = plano(useDeferredValue(texto)).split(/\s+/).filter(Boolean);
  const pasa = FILTROS.find(([id]) => id === filtro)![2];
  const visibles = alumnas.filter((a) => pasa(a) && palabras.every((p) => plano(`${a.nombre} ${a.email}`).includes(p)));
  const cuantas = (si: (a: AlumnaPanel) => unknown) => alumnas.filter(si).length;
  const cifras: [string, number][] = [
    ["Alumnas 777+", alumnas.length],
    ["Respondieron", cuantas((a) => a.fila?.respondida_en)],
    ["Para revisar", cuantas(porRevisar)],
    ["Con audio", cuantas((a) => a.fila?.hayAudio)],
    ["Enviadas", cuantas((a) => a.fila?.enviada_en)],
    ["Escucharon", cuantas((a) => a.fila?.escuchada_en)],
  ];

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className={`shrink-0 border-b border-slate-200 bg-white p-3 ${abierta ? "max-lg:hidden" : ""}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <dl className="flex min-w-0 flex-wrap gap-x-6 gap-y-2">
            {cifras.map(([nombre, valor]) => (
              <div key={nombre}>
                <dt className="text-xs text-slate-600">{nombre}</dt>
                <dd className={`text-xl font-semibold tabular-nums ${nombre === "Para revisar" && valor > 0 ? "text-red-700" : "text-slate-900"}`}>{valor}</dd>
              </div>
            ))}
          </dl>
          <AgregarAlumna desactivado={sinTabla} />
        </div>
        {sinTabla && (
          <p role="alert" className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900">
            Falta crear la tabla de hipnosis: correr supabase/hipnosis.sql en Supabase. La lista se ve, pero todavía no se puede guardar nada.
          </p>
        )}
      </div>

      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-[minmax(0,1fr)] lg:grid-cols-[26rem_minmax(0,1fr)]">
        <div className={`min-h-0 flex-col border-r border-slate-200 bg-white ${abierta ? "hidden lg:flex" : "flex"}`}>
          <div className="flex shrink-0 gap-2 p-3">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Buscar por nombre o mail</span>
              <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar" className={`${CAMPO} ${ALTO} pl-9`} />
            </label>
            <label className="w-40 shrink-0">
              <span className="sr-only">Estado</span>
              <select
                value={filtro}
                onChange={(e) => setFiltro(e.target.value as Filtro)}
                className={`${CAMPO} ${ALTO} ${filtro !== "todas" ? "border-blue-600 bg-blue-50 font-medium text-blue-800" : ""}`}
              >
                {FILTROS.map(([id, nombre]) => (
                  <option key={id} value={id}>
                    {nombre}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {visibles.length > 0 ? (
            <ul className="min-h-0 grow divide-y divide-slate-100 overflow-y-auto overscroll-contain border-t border-slate-100">
              {visibles.map((a) => (
                <Fila key={a.id} alumna={a} abierta={a === abierta} />
              ))}
              {incompleta && <li className="p-4 text-sm text-slate-600">Hay más de 1.000 aplicaciones: las más viejas sin venta no se revisan.</li>}
            </ul>
          ) : (
            <Vacio
              titulo={alumnas.length === 0 ? "Todavía no hay alumnas" : "No hay alumnas acá"}
              texto={alumnas.length === 0 ? "Cuando el panel registre una venta de 777 o VIP, aparece sola." : "Probá con otra búsqueda u otro estado."}
            />
          )}
        </div>

        {abierta ? (
          <Ficha key={abierta.id} alumna={abierta} mails={mails} desactivado={sinTabla} />
        ) : (
          <div className="hidden items-center justify-center lg:flex">
            <Vacio titulo="Elegí una alumna" texto="Acá vas a ver sus respuestas, el guion y el audio." />
          </div>
        )}
      </div>
    </div>
  );
}

type Check = { nombre: string; hecho: boolean; alerta?: boolean; cuando: string };

/** The six checks of each student, in the order they happen. */
function checksDe(a: AlumnaPanel): Check[] {
  const f: Partial<EstadoHipnosis> = a.fila ?? {};
  return [
    { nombre: "Respondió", hecho: Boolean(f.respondida_en), cuando: escribir(f.respondida_en) },
    porRevisar(a)
      ? { nombre: prioritaria(a) ? "Revisar YA" : "Revisar", hecho: false, alerta: true, cuando: escribir(f.respondida_en) }
      : { nombre: f.revisar ? "Revisada" : "Sin alerta", hecho: Boolean(f.respondida_en), cuando: escribir(f.revisada_en) },
    { nombre: "Guion", hecho: Boolean(f.aprobado_en), cuando: escribir(f.aprobado_en) },
    { nombre: "Audio generado", hecho: Boolean(f.hayAudio), cuando: escribir(f.audio_en) },
    { nombre: "Enviada", hecho: Boolean(f.enviada_en), cuando: escribir(f.enviada_en) },
    { nombre: "Escuchó", hecho: Boolean(f.escuchada_en), cuando: escribir(f.escuchada_en) },
  ];
}

function Marca({ nombre, hecho, alerta, cuando }: Check) {
  const color = alerta ? "bg-red-600 text-white" : hecho ? "bg-emerald-100 text-emerald-900" : "border border-slate-200 text-slate-500";
  const Icono = alerta ? AlertTriangle : hecho ? Check : Circle;
  return (
    <span title={cuando ? `${nombre}: ${cuando}` : hecho || alerta ? nombre : `${nombre}: todavía no`} className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${color}`}>
      <Icono aria-hidden className={`h-3 w-3 shrink-0 ${hecho || alerta ? "" : "opacity-50"}`} />
      {nombre}
      <span className="sr-only">{alerta ? ", pendiente" : hecho ? ", hecho" : ", todavía no"}</span>
    </span>
  );
}

const plan = (a: AlumnaPanel) => (a.ticket ? TICKETS[a.ticket].nombre : "Sin plan");

function Fila({ alumna, abierta }: { alumna: AlumnaPanel; abierta: boolean }) {
  return (
    <li className="[contain-intrinsic-size:auto_7rem] [content-visibility:auto]">
      <a
        href={`/equipo/hipnosis?alumna=${alumna.id}`}
        aria-current={abierta ? "true" : undefined}
        onClick={(e) => {
          // Ctrl or the wheel still open another tab.
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          abrir(alumna.id);
        }}
        className="block border-l-2 border-transparent px-4 py-3 transition-colors hover:bg-slate-50 aria-[current]:border-blue-600 aria-[current]:bg-blue-50/60"
      >
        <span className="flex items-baseline justify-between gap-3">
          <span className="truncate font-medium text-slate-900">{alumna.nombre}</span>
          {alumna.closer && <Avatar closer={alumna.closer} />}
        </span>
        <span className="mt-0.5 block truncate text-sm text-slate-600">
          {plan(alumna)}
          {alumna.agregadaAMano && " · agregada a mano"}
          {alumna.sinVenta && " · sin venta en el panel"}
          {alumna.fila?.bloqueada && " · link bloqueado"}
        </span>
        <span className="mt-2 flex flex-wrap gap-1">
          {checksDe(alumna).map((c) => (
            <Marca key={c.nombre} {...c} />
          ))}
        </span>
      </a>
    </li>
  );
}

/** Runs an action and keeps what went wrong, to show it next to its buttons. */
function useAccion() {
  const [ocupado, empezar] = useTransition();
  const [error, setError] = useState("");
  const correr = (accion: () => Promise<Resultado>, despues?: () => void) =>
    empezar(async () => {
      setError("");
      try {
        const resultado = await accion();
        if (resultado.ok) despues?.();
        else setError(resultado.error);
      } catch {
        setError("No se pudo. Revisá tu conexión y probá de nuevo.");
      }
    });
  return { ocupado, error, setError, correr };
}

const Falla = ({ texto }: { texto: string }) =>
  texto ? (
    <p role="alert" className="mt-2 text-sm font-medium text-red-700">
      {texto}
    </p>
  ) : null;

const AZUL = `${BOTON} bg-blue-600 text-white hover:bg-blue-700`;

function mensajeDe(a: AlumnaPanel): string {
  const saludo = a.nombre.includes("@") ? "¡Hola!" : `¡Hola ${a.fila?.nombreElegido || a.nombre.split(" ")[0]}!`;
  const listo = a.fila?.hayAudio;
  return listo
    ? `${saludo} Tu hipnosis personalizada ya está lista 🤍 La escuchás y la descargás desde tu link personal (es solo tuyo): ${a.link}`
    : `${saludo} Para preparar tu hipnosis personalizada necesito que completes unas preguntas, son unos 15 minutos. Este link es solo tuyo: ${a.link}`;
}

function Ficha({ alumna, mails, desactivado }: { alumna: AlumnaPanel; mails: Mails; desactivado: boolean }) {
  const { fila } = alumna;
  const { ocupado, error, correr } = useAccion();
  const alerta = porRevisar(alumna);
  const bloqueada = Boolean(fila?.bloqueada);
  const puedeEnviar = Boolean(fila?.hayAudio) && !alerta && !desactivado;
  const [leido, setLeido] = useState<{ detalle: DetalleHipnosis | null; falla: string }>({ detalle: null, falla: "" });
  const { detalle, falla } = leido;

  // Her answers and script are only asked for when her profile is open, and again after each change.
  useEffect(() => {
    let vigente = true;
    const poner = (nuevo: typeof leido) => vigente && setLeido(nuevo);
    leerDetalle(alumna.clave).then(
      (r) => poner(r.ok ? { detalle: r.detalle, falla: "" } : { detalle: null, falla: r.error }),
      () => poner({ detalle: null, falla: "No se pudo leer. Revisá tu conexión y recargá la página." }),
    );
    return () => {
      vigente = false;
    };
  }, [alumna]);

  return (
    <article className="@container relative min-h-0 overflow-y-auto overscroll-contain">
      <header className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
        <button
          type="button"
          onClick={() => window.history.pushState(null, "", "/equipo/hipnosis")}
          className="-ml-2 mb-2 inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-medium text-slate-600 lg:hidden"
        >
          <ArrowLeft aria-hidden className="h-4 w-4" /> Todas las alumnas
        </button>
        <h2 className="text-xl font-semibold tracking-tight [overflow-wrap:anywhere]">{alumna.nombre}</h2>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-slate-600">
          <span className="font-medium text-slate-900">{plan(alumna)}</span>
          {alumna.closer && <Avatar closer={alumna.closer} conNombre />}
          <span className="[overflow-wrap:anywhere]">{alumna.email}</span>
          {alumna.telefono && <span>{alumna.telefono}</span>}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {alumna.link ? (
            <>
              <Copiar texto={() => alumna.link!} Icono={Link2}>
                Copiar link
              </Copiar>
              <Copiar texto={() => mensajeDe(alumna)} Icono={MessageCircle}>
                Copiar mensaje de WhatsApp
              </Copiar>
            </>
          ) : (
            <p className="text-sm font-medium text-red-700">Falta ROADMAP_SECRET: no se pueden armar los links.</p>
          )}
          <form method="post" action="/equipo/hipnosis/abrir" target="_blank">
            <input type="hidden" name="clave" value={alumna.clave} />
            <button type="submit" className={BOTON_CLARO}>
              <ExternalLink aria-hidden className="h-4 w-4" /> Ver su página
            </button>
          </form>
          <button
            type="button"
            disabled={ocupado || desactivado}
            onClick={() => {
              if (!bloqueada && !window.confirm("Su link deja de funcionar hasta que lo desbloquees. ¿Seguimos?")) return;
              correr(() => bloquearLink(alumna.clave, !bloqueada));
            }}
            className={BOTON_CLARO}
          >
            <Ban aria-hidden className="h-4 w-4" /> {bloqueada ? "Desbloquear link" : "Bloquear link"}
          </button>
          {mails.formulario && !fila?.respondida_en && (
            <button type="button" disabled={ocupado || desactivado} onClick={() => correr(() => enviarPorMail(alumna.clave, "formulario"))} className={BOTON_CLARO}>
              <Send aria-hidden className="h-4 w-4" /> Mandar el formulario por mail
            </button>
          )}
        </div>
        {bloqueada && <p className="mt-2 text-sm font-medium text-red-700">Link bloqueado: no puede ver la página ni escuchar el audio.</p>}
        <Falla texto={error} />
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 p-3 sm:p-6 @min-[47rem]:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          {alerta && (
            <section role="alert" className="rounded-xl border-2 border-red-600 bg-red-50 p-4">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-red-800">
                <AlertTriangle aria-hidden className="h-4 w-4" /> {prioritaria(alumna) ? "Revisar antes que nada" : "Revisar antes de preparar su audio"}
              </h3>
              {detalle?.respuestas && <p className="mt-2 text-sm text-slate-900">Marcó: {saludEnPalabras(detalle.respuestas)}</p>}
              <button type="button" disabled={ocupado} onClick={() => correr(() => marcarRevisada(alumna.clave))} className={`${AZUL} mt-3`}>
                Marcar revisada
              </button>
            </section>
          )}
          {detalle ? (
            <>
              <Respuestas respuestas={detalle.respuestas} />
              <Guion alumna={alumna} guardado={detalle.guion ?? ""} desactivado={desactivado} />
            </>
          ) : falla ? (
            <Falla texto={falla} />
          ) : (
            <p role="status" className="p-4 text-sm text-slate-600">
              Cargando respuestas y guion…
            </p>
          )}
        </div>

        <div className="space-y-4">
          <Seccion titulo="Estado">
            <ul className="space-y-2">
              {[...checksDe(alumna), { nombre: "Descargó", hecho: Boolean(fila?.descargada_en), cuando: escribir(fila?.descargada_en) }].map((c) => (
                <li key={c.nombre} className="flex items-center justify-between gap-3">
                  <Marca {...c} />
                  <span className="text-xs tabular-nums text-slate-600">{c.cuando}</span>
                </li>
              ))}
            </ul>
          </Seccion>
          <Audio alumna={alumna} desactivado={desactivado} />
          <Seccion titulo="Entrega">
            <p className="text-sm text-slate-600">
              {fila?.enviada_en
                ? `Enviada el ${escribir(fila.enviada_en)} ${fila.enviada_por === "mail" ? "por mail" : "a mano"}. Ya puede escucharla.`
                : "Hasta que no figure como enviada, ella no puede escuchar el audio."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {mails.audio && (
                <button type="button" disabled={ocupado || !puedeEnviar} onClick={() => correr(() => enviarPorMail(alumna.clave, "audio"))} className={AZUL}>
                  <Send aria-hidden className="h-4 w-4" /> {fila?.enviada_en ? "Reenviar por mail" : "Enviar por mail"}
                </button>
              )}
              {fila?.enviada_en ? (
                <button type="button" disabled={ocupado} onClick={() => correr(() => marcarEnviada(alumna.clave, false))} className={BOTON_CLARO}>
                  Quitar la marca de enviada
                </button>
              ) : (
                <button type="button" disabled={ocupado || !puedeEnviar} onClick={() => correr(() => marcarEnviada(alumna.clave, true))} className={BOTON_CLARO}>
                  <Check aria-hidden className="h-4 w-4" /> Marcar como enviada (manual)
                </button>
              )}
            </div>
            {!puedeEnviar && !fila?.enviada_en && <p className="mt-2 text-xs text-slate-500">{alerta ? "Primero hay que revisar la alerta de salud." : "Primero hay que subir el audio."}</p>}
          </Seccion>
        </div>
      </div>
    </article>
  );
}

function Respuestas({ respuestas }: { respuestas: DetalleHipnosis["respuestas"] }) {
  if (!respuestas) {
    return (
      <Seccion titulo="Respuestas">
        <p className="text-sm text-slate-600">Todavía no respondió el formulario.</p>
      </Seccion>
    );
  }
  return (
    <Seccion
      titulo="Respuestas"
      accion={
        <Copiar texto={() => datosParaGuion(respuestas)} Icono={ClipboardList} title="Sin las respuestas de salud ni el mail">
          Copiar datos para el guion
        </Copiar>
      }
    >
      <dl className="space-y-3">
        {respuestasLegibles(respuestas)
          .filter((r) => r.respuesta)
          .map((r) => (
            <div key={r.pregunta}>
              <dt className="text-sm text-slate-600">{r.pregunta}</dt>
              <dd className="mt-0.5 max-w-[65ch] whitespace-pre-line text-slate-900 [overflow-wrap:anywhere]">{r.respuesta}</dd>
            </div>
          ))}
        <div>
          <dt className="text-sm text-slate-600">Salud</dt>
          <dd className="mt-0.5 text-slate-900">{saludEnPalabras(respuestas)}</dd>
        </div>
      </dl>
    </Seccion>
  );
}

function Guion({ alumna, guardado, desactivado }: { alumna: AlumnaPanel; guardado: string; desactivado: boolean }) {
  const [texto, setTexto] = useState(guardado);
  const { ocupado, error, correr } = useAccion();
  const aprobado = alumna.fila?.aprobado_en;
  const cambiado = texto.trim() !== guardado;

  return (
    <Seccion titulo="Guion" accion={<p className="text-sm text-slate-600">{aprobado ? `Aprobado el ${escribir(aprobado)}` : guardado ? "Borrador" : "Sin guion"}</p>}>
      <label>
        <span className="sr-only">Guion de su hipnosis</span>
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={LARGO_GUION} rows={12} placeholder="Pegá acá el guion" className={`${CAMPO} py-2 leading-relaxed`} />
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" disabled={ocupado || desactivado || !cambiado} onClick={() => correr(() => guardarGuion(alumna.clave, texto, false))} className={BOTON_CLARO}>
          Guardar borrador
        </button>
        <button type="button" disabled={ocupado || desactivado || !texto.trim() || (Boolean(aprobado) && !cambiado)} onClick={() => correr(() => guardarGuion(alumna.clave, texto, true))} className={AZUL}>
          <Check aria-hidden className="h-4 w-4" /> Aprobar guion
        </button>
        {texto.trim() && (
          <Copiar texto={() => texto} Icono={Copy}>
            Copiar
          </Copiar>
        )}
      </div>
      <Falla texto={error} />
    </Seccion>
  );
}

function Audio({ alumna, desactivado }: { alumna: AlumnaPanel; desactivado: boolean }) {
  const { fila } = alumna;
  const { ocupado, error, setError, correr } = useAccion();
  const [avance, setAvance] = useState<number | null>(null);
  const campo = useRef<HTMLInputElement>(null);

  function subir(archivo: File) {
    setError("");
    if (!/\.mp3$/i.test(archivo.name)) return setError("Tiene que ser un archivo MP3.");
    if (archivo.size > PESO_MAXIMO_AUDIO) return setError(`El archivo pesa más de ${PESO_MAXIMO_AUDIO / 1024 / 1024} MB.`);
    if (fila?.hayAudio && !window.confirm("Se reemplaza el audio actual. Va a haber que marcarlo como enviado de nuevo. ¿Seguimos?")) return;
    setAvance(0);
    correr(async () => {
      try {
        const ruta = `hipnosis/${alumna.id}/${Date.now().toString(36)}.mp3`;
        await uploadPresigned(ruta, archivo, {
          access: "private",
          handleUploadUrl: "/equipo/hipnosis/subida",
          clientPayload: alumna.clave,
          contentType: "audio/mpeg",
          onUploadProgress: ({ percentage }) => setAvance(Math.round(percentage)),
        });
        return await guardarAudio(alumna.clave, ruta);
      } finally {
        setAvance(null);
      }
    });
  }

  return (
    <Seccion titulo="Audio">
      {fila?.hayAudio && (
        <audio controls preload="none" src={`/equipo/hipnosis/audio?alumna=${alumna.id}&v=${encodeURIComponent(fila.audio_en ?? "")}`} className="mb-3 w-full" />
      )}
      <input
        ref={campo}
        type="file"
        accept="audio/mpeg,.mp3"
        className="hidden"
        onChange={(e) => {
          const archivo = e.target.files?.[0];
          e.target.value = "";
          if (archivo) subir(archivo);
        }}
      />
      <button type="button" disabled={ocupado || desactivado} onClick={() => campo.current?.click()} className={fila?.hayAudio ? BOTON_CLARO : AZUL}>
        <Upload aria-hidden className="h-4 w-4" /> {fila?.hayAudio ? "Reemplazar el MP3" : "Subir el MP3"}
      </button>
      {avance !== null && (
        <p role="status" className="mt-2 text-sm tabular-nums text-slate-600">
          Subiendo… {avance} %
        </p>
      )}
      <Falla texto={error} />
    </Seccion>
  );
}

function AgregarAlumna({ desactivado }: { desactivado: boolean }) {
  const ventana = useRef<HTMLDialogElement>(null);
  const { ocupado, error, setError, correr } = useAccion();

  return (
    <>
      <button
        type="button"
        disabled={desactivado}
        onClick={() => {
          setError("");
          ventana.current?.showModal();
        }}
        className={BOTON_CLARO}
      >
        <UserPlus aria-hidden className="h-4 w-4" /> Agregar alumna a mano
      </button>
      <dialog ref={ventana} aria-labelledby="agregar-alumna" className="m-auto w-[min(24rem,calc(100vw-2rem))] rounded-xl border border-slate-200 bg-white p-5 text-slate-900 backdrop:bg-slate-900/50">
        <h2 id="agregar-alumna" className="text-lg font-semibold">
          Agregar alumna
        </h2>
        <p className="mt-1 text-sm text-slate-600">Para quien compró 777 o VIP y no figura en el panel.</p>
        <form
          className="mt-4 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const formulario = e.currentTarget;
            const datos = new FormData(formulario);
            correr(
              () => agregarAlumna(String(datos.get("nombre")), String(datos.get("email")), String(datos.get("ticket"))),
              () => {
                formulario.reset();
                ventana.current?.close();
              },
            );
          }}
        >
          <label className="block text-sm font-medium">
            Nombre
            <input name="nombre" required maxLength={100} autoComplete="off" className={`${CAMPO} ${ALTO} mt-1 font-normal`} />
          </label>
          <label className="block text-sm font-medium">
            Mail
            <input name="email" type="email" required maxLength={200} autoComplete="off" className={`${CAMPO} ${ALTO} mt-1 font-normal`} />
          </label>
          <label className="block text-sm font-medium">
            Plan
            <select name="ticket" className={`${CAMPO} ${ALTO} mt-1 font-normal`}>
              {TICKETS_CON_HIPNOSIS.map((t) => (
                <option key={t} value={t}>
                  {TICKETS[t].nombre}
                </option>
              ))}
            </select>
          </label>
          <Falla texto={error} />
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={() => ventana.current?.close()} className={BOTON_CLARO}>
              Cancelar
            </button>
            <button type="submit" disabled={ocupado} className={AZUL}>
              {ocupado ? "Agregando…" : "Agregar"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
