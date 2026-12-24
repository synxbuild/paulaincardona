"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition, type ReactNode } from "react";
import { Check, FileText, MessageCircle, Paperclip, Plus, Search, X } from "lucide-react";
import { anularIngreso, cortarAcceso, marcarAccesoDado, reintentarEntrega } from "@/app/equipo/acciones";
import { CampoMonto } from "./CampoMonto";
import { useLinkChat } from "./chat";
import { Opcion } from "./CerrarLead";
import { CLOSERS, TICKETS, enPesos, type Closer, type Ticket } from "./contenido";
import { LIMITE_ARCHIVO, MEDIOS, leerCorreo, montoEnCampo, type Entrega, type FilaIngreso, type Medio, type Que, type RespuestaIngreso } from "./ingreso";
import type { FilaVencimiento } from "./vencimientos";
import { closerDelPerfil, usePerfil } from "./perfil";
import { ALTO, BOTON, BOTON_CLARO, CAMPO, Vacio } from "./piezas";

const DOLARES = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });
/** Photos are shrunk before they go up: a phone photo is 4 MB or more, and a receipt does not need it. */
const LADO_MAXIMO = 2000;
const SIN_LEER = "No se pudo leer esa foto. Si es del iPhone en formato HEIC, mandá una captura de pantalla o una foto en JPG.";

/** Lower case and without accents, so «Maria» finds «María». */
const plano = (texto: string) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** The id of this form: it travels with the payment, so sending it twice saves it once. */
function nuevoId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** The receipt as it will be sent: a PDF as it is, a photo shrunk to a JPEG. Or why it cannot be. */
async function preparar(archivo: File): Promise<{ archivo: File } | { error: string }> {
  if (archivo.type === "application/pdf" || /\.pdf$/i.test(archivo.name)) {
    return archivo.size > LIMITE_ARCHIVO ? { error: "El PDF pesa más de 4 MB. Mandá una captura de pantalla o una foto." } : { archivo };
  }
  if (!archivo.type.startsWith("image/") && !/\.(jpe?g|png|webp|heic|heif)$/i.test(archivo.name)) return { error: "Solo se aceptan PDF, o fotos y capturas en JPG, PNG o WEBP." };
  const url = URL.createObjectURL(archivo);
  try {
    const foto = new Image();
    foto.src = url;
    await foto.decode();
    const lado = Math.max(foto.naturalWidth, foto.naturalHeight);
    if (archivo.size <= 1_500_000 && lado <= LADO_MAXIMO && ["image/jpeg", "image/png", "image/webp"].includes(archivo.type)) return { archivo };
    const escala = Math.min(1, LADO_MAXIMO / lado);
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.round(foto.naturalWidth * escala);
    lienzo.height = Math.round(foto.naturalHeight * escala);
    const contexto = lienzo.getContext("2d");
    if (!contexto) return { error: SIN_LEER };
    // A JPEG has no transparency: a screenshot with it would come out black.
    contexto.fillStyle = "#fff";
    contexto.fillRect(0, 0, lienzo.width, lienzo.height);
    contexto.drawImage(foto, 0, 0, lienzo.width, lienzo.height);
    const jpeg = await new Promise<Blob | null>((listo) => lienzo.toBlob(listo, "image/jpeg", 0.85));
    if (!jpeg) return { error: SIN_LEER };
    if (jpeg.size > LIMITE_ARCHIVO) return { error: "La foto pesa demasiado. Mandá una captura de pantalla." };
    return { archivo: new File([jpeg], "comprobante.jpg", { type: "image/jpeg" }) };
  } catch {
    return { error: SIN_LEER };
  } finally {
    URL.revokeObjectURL(url);
  }
}

const tamano = (bytes: number) => (bytes < 1_000_000 ? `${Math.max(1, Math.round(bytes / 1000))} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`);

type Aviso = { texto: string; mal: boolean };

/** Every payment, from Whop and by hand. Adding one and correcting one open over the list: the list is the screen. */
export function Ingresos({
  filas,
  terminan,
  tiendup,
  hoy,
  emailInicial,
  nombreInicial,
  telefonoInicial,
  leadInicial,
  leadNombre,
}: {
  filas: FilaIngreso[] | null;
  terminan: FilaVencimiento[];
  /** Hay clave de Tiendup: el acceso se da solo. Si no, se da a mano. */
  tiendup: boolean;
  hoy: string;
  emailInicial: string;
  nombreInicial: string;
  telefonoInicial: string;
  /** The lead whose sheet this came from: the payment goes to it whatever mail is typed. */
  leadInicial: string;
  leadNombre: string;
}) {
  const vieneConDatos = Boolean(emailInicial || nombreInicial || telefonoInicial);
  const [agregando, setAgregando] = useState(vieneConDatos);
  const [visita, setVisita] = useState(0);
  const [editando, setEditando] = useState<FilaIngreso | null>(null);
  const [aAnular, setAAnular] = useState<FilaIngreso | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [texto, setTexto] = useState("");
  // Here and not in the form: while a payment is being saved its window stays open, so the answer is always seen.
  const guardado = useTransition();
  const [guardando] = guardado;

  // Whoever comes from the sheet of a lead finds the form open with her data. The router keeps this screen alive
  // when leaving it, so on the way out it goes back to how it started: coming again from the same lead works too.
  useEffect(() => {
    if (!vieneConDatos) return;
    return () => {
      setAgregando(true);
      setVisita((n) => n + 1);
    };
  }, [vieneConDatos]);

  const palabras = plano(texto).split(/\s+/).filter(Boolean);
  const visibles = (filas ?? []).filter((f) => {
    const datos = plano(`${f.email} ${f.nombre} ${f.lead?.nombre ?? ""} ${f.telefono}`);
    return palabras.every((p) => datos.includes(p));
  });
  const aMano = !tiendup && visibles.some((f) => f.editar && !f.acceso);
  const hayQueCortar = terminan.some((f) => f.urgente && !f.cortada);

  return (
    <main className="@container w-full min-w-0 space-y-4 p-4 pb-16 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl font-semibold tracking-tight">
          Ingresos {filas && <span className="ml-1 text-base font-normal tabular-nums tracking-normal text-slate-500">{filas.length}</span>}
        </h1>
        <label className="relative w-full @max-2xl:order-last @2xl:w-72">
          <span className="sr-only">Buscar por nombre, mail o teléfono</span>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Nombre o mail" className={`${CAMPO} ${ALTO} pl-9`} />
        </label>
        <button
          type="button"
          onClick={() => {
            setAviso(null);
            setAgregando(true);
          }}
          className={`${BOTON} bg-blue-600 text-white hover:bg-blue-700`}
        >
          <Plus aria-hidden className="h-4 w-4" /> Agregar ingreso
        </button>
      </div>

      {/* In sight also for whoever was correcting something far down the list. */}
      <div role="status" className="sticky top-3 z-10 empty:hidden">
        {aviso && (
          <p className={`flex items-center gap-3 rounded-lg py-1 pl-4 pr-1 text-sm font-medium shadow-sm ${aviso.mal ? "bg-amber-50 text-amber-950" : "bg-emerald-50 text-emerald-950"}`}>
            <span className="min-w-0 grow py-2">{aviso.texto}</span>
            <button type="button" onClick={() => setAviso(null)} className="grid h-11 w-11 shrink-0 place-items-center rounded-lg hover:bg-black/5 sm:h-9 sm:w-9">
              <X aria-hidden className="h-4 w-4" />
              <span className="sr-only">Cerrar el aviso</span>
            </button>
          </p>
        )}
      </div>

      {hayQueCortar && <Terminan filas={terminan} />}

      {!filas ? (
        <Vacio titulo="No se pudo leer la lista" texto="Probá de nuevo en unos segundos. No se perdió nada." />
      ) : (
        <section aria-label="Todos los ingresos" className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          {aMano && <p className="border-b border-slate-100 px-4 py-2.5 text-sm text-slate-600">El acceso se da a mano en Tiendup. Cuando lo des, tocá «Ya se lo di».</p>}
          {visibles.length === 0 ? (
            <Vacio
              titulo={filas.length === 0 ? "Todavía no hay ingresos" : "Nada con esa búsqueda"}
              texto={filas.length === 0 ? "Los de Whop aparecen solos. Los otros se suman con «Agregar ingreso»." : "Probá con otro mail o nombre."}
            />
          ) : (
            <>
              <div aria-hidden className={`hidden border-b border-slate-200 px-4 py-2.5 text-sm text-slate-500 @4xl:grid ${COLUMNAS}`}>
                <span>Quién pagó</span>
                <span>Qué pagó</span>
                <span>Cuándo y cómo</span>
                <span>Curso</span>
              </div>
              <ul className="divide-y divide-slate-100">
                {visibles.map((f) => (
                  <Fila key={f.pago} fila={f} tiendup={tiendup} onEditar={() => setEditando(f)} />
                ))}
              </ul>
            </>
          )}
          {filas.length >= 1000 && <p className="border-t border-slate-100 px-4 py-2.5 text-sm text-slate-600">Se muestran los 1.000 más nuevos.</p>}
        </section>
      )}

      {!hayQueCortar && terminan.length > 0 && <Terminan filas={terminan} />}

      {/* Always there, so closing it by mistake does not lose what was written. */}
      <Ventana titulo="Agregar ingreso" salir="Cerrar" abierta={agregando} fija={guardando} onSalir={() => setAgregando(false)}>
        <Formulario
          key={visita}
          hoy={hoy}
          guardado={guardado}
          emailInicial={emailInicial}
          nombreInicial={nombreInicial}
          telefonoInicial={telefonoInicial}
          leadInicial={leadInicial}
          leadNombre={leadNombre}
          onListo={(nuevo) => {
            setAviso(nuevo);
            setAgregando(false);
          }}
        />
      </Ventana>
      <Ventana titulo="Editar ingreso" salir="Salir sin guardar" abierta={editando !== null} fija={guardando} onSalir={() => setEditando(null)}>
        {editando && (
          <Formulario
            key={editando.pago}
            hoy={hoy}
            guardado={guardado}
            emailInicial={editando.email}
            nombreInicial={editando.nombre}
            telefonoInicial={editando.telefono}
            corregir={{
              fila: editando,
              onAnular: () => {
                setAAnular(editando);
                setEditando(null);
              },
            }}
            onListo={(nuevo) => {
              setAviso(nuevo);
              setEditando(null);
            }}
          />
        )}
      </Ventana>
      <Ventana chica titulo="¿Anular este ingreso?" salir="Salir sin anular" abierta={aAnular !== null} onSalir={() => setAAnular(null)}>
        {aAnular && <Anular key={aAnular.pago} fila={aAnular} onSalir={() => setAAnular(null)} />}
      </Ventana>
    </main>
  );
}

const SOLA = "sola";

/** A window over the page. On the phone, the ones with a form take the whole screen. */
function Ventana({
  titulo,
  salir,
  abierta,
  chica = false,
  fija = false,
  onSalir,
  children,
}: {
  titulo: string;
  /** What leaving means, for whoever does not see the X. */
  salir: string;
  abierta: boolean;
  chica?: boolean;
  /** It cannot be closed for now. */
  fija?: boolean;
  onSalir: () => void;
  children: ReactNode;
}) {
  const ventana = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    if (!abierta) return;
    const esta = ventana.current;
    if (!esta) return;
    esta.returnValue = "";
    esta.showModal();
    // Also when leaving the screen: the router keeps it alive, and an open window would block the next one.
    return () => esta.close(SOLA);
  }, [abierta]);

  return (
    <dialog
      ref={ventana}
      aria-labelledby={id}
      onCancel={(e) => {
        if (fija) e.preventDefault();
      }}
      onClose={(e) => {
        // Only when the person closed it.
        if (!e.currentTarget.open && e.currentTarget.returnValue !== SOLA) onSalir();
      }}
      className={`m-auto overflow-y-auto overscroll-contain bg-white text-slate-900 backdrop:bg-slate-900/50 ${
        chica
          ? "max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100vw-2rem))] rounded-xl"
          : "max-sm:h-dvh max-sm:max-h-none max-sm:w-full max-sm:max-w-none sm:max-h-[calc(100dvh-2rem)] sm:w-[min(46rem,calc(100vw-2rem))] sm:rounded-xl"
      }`}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-white px-5 pb-3 pt-4">
        <h2 id={id} className="text-xl font-semibold tracking-tight">
          {titulo}
        </h2>
        <button type="button" disabled={fija} onClick={onSalir} className="-mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-50">
          <X aria-hidden className="h-5 w-5" />
          <span className="sr-only">{salir}</span>
        </button>
      </div>
      {children}
    </dialog>
  );
}

/**
 * What happened with the course in Tiendup, in plain words. The purchase mail is left out on purpose: since 22/12/2026
 * it is not reaching buyers, and the team gives the access by hand in Tiendup.
 */
function contarEntrega(entrega: Entrega | null): Aviso {
  if (!entrega) return { texto: "No se pudo comprobar el curso en Tiendup: tocá «Reintentar» en la lista.", mal: true };
  const texto = {
    hecho: "Ya tiene el curso MAGNETICA en Tiendup.",
    fallo: "No se pudo dar el curso en Tiendup: tocá «Reintentar» en la lista.",
    "sin-configurar": "El curso hay que darlo a mano en Tiendup.",
  }[entrega.acceso];
  return { texto, mal: entrega.acceso !== "hecho" };
}

/** Loads a payment or, with «corregir», changes one that is already in the list. */
function Formulario({
  hoy,
  guardado: [guardando, guardar],
  emailInicial,
  nombreInicial,
  telefonoInicial,
  leadInicial = "",
  leadNombre = "",
  corregir,
  onListo,
}: {
  hoy: string;
  guardado: ReturnType<typeof useTransition>;
  emailInicial: string;
  nombreInicial: string;
  telefonoInicial: string;
  leadInicial?: string;
  leadNombre?: string;
  corregir?: { fila: FilaIngreso; onAnular: () => void };
  /** Saved: what happened, to say it over the list. */
  onListo: (aviso: Aviso) => void;
}) {
  const router = useRouter();
  const fila = corregir?.fila;
  const previo = fila?.editar;
  const campoMonto = useId();
  const [id, setId] = useState(() => fila?.pago.replace("manual-", "") ?? nuevoId());
  const [email, setEmail] = useState(emailInicial);
  const [nombre, setNombre] = useState(nombreInicial);
  const [telefono, setTelefono] = useState(telefonoInicial);
  const [medio, setMedio] = useState<Medio | "">(previo?.medio ?? "");
  const [que, setQue] = useState<Que | "">(previo?.que ?? "");
  const [pagoEn, setPagoEn] = useState<"usd" | "ars">(previo?.moneda ?? "ars");
  const [monto, setMonto] = useState(previo?.monto ?? "");
  const [equivalente, setEquivalente] = useState(previo?.equivalente ?? "");
  const [cuando, setCuando] = useState(previo?.dia ?? "");
  const [repetido, setRepetido] = useState(false);
  // Whoever is using the panel comes already chosen.
  const mio = closerDelPerfil(usePerfil());
  const [elegido, setElegido] = useState<Closer | "">(fila?.cargo ?? "");
  const closer = elegido || mio || "";
  const [archivo, setArchivo] = useState<File | null>(null);
  const [vuelta, setVuelta] = useState(0);
  const [preparando, setPreparando] = useState(false);
  const [falla, setFalla] = useState("");
  // The next payment loaded in this window is another person's until the sheet sends her again.
  const [conLead, setConLead] = useState(Boolean(leadInicial));
  // A reservation is always in pesos.
  const moneda = que === "reserva" ? "ars" : pagoEn;
  const pideEquivalente = moneda === "ars" && que !== "";
  // With another email or another ticket the mail goes out again; with anything else, nothing does.
  const otroMail = fila !== undefined && leerCorreo(email) !== fila.email.toLowerCase();
  const otroTicket = previo != null && que !== previo.que;
  const listo = email.trim() !== "" && nombre.trim() !== "" && telefono.trim() !== "" && medio !== "" && que !== "" && monto.trim() !== "" && (!pideEquivalente || equivalente.trim() !== "") && closer !== "";

  // The price of the ticket comes already written in the field that goes in dollars.
  function elegir(nuevo: Que, en: "usd" | "ars") {
    const precio = nuevo === "reserva" ? "" : montoEnCampo(TICKETS[nuevo].precio);
    setQue(nuevo);
    setPagoEn(en);
    setEquivalente(en === "ars" ? precio : "");
    if (en === "usd" && nuevo !== "reserva") setMonto(precio);
    else if (en !== pagoEn) setMonto("");
  }

  async function elegirArchivo(nuevo: File | undefined) {
    setFalla("");
    setArchivo(null);
    if (!nuevo) return;
    setPreparando(true);
    const listoElArchivo = await preparar(nuevo);
    setPreparando(false);
    if ("error" in listoElArchivo) {
      setFalla(listoElArchivo.error);
      // The file stays chosen in the field otherwise: it would look attached.
      setVuelta((n) => n + 1);
    } else setArchivo(listoElArchivo.archivo);
  }

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!listo || guardando || preparando) return;
    setFalla("");
    const datos = new FormData();
    datos.set("id", id);
    datos.set("email", email);
    datos.set("nombre", nombre);
    datos.set("telefono", telefono);
    datos.set("medio", medio);
    datos.set("que", que);
    datos.set("moneda", moneda);
    datos.set("monto", monto);
    if (pideEquivalente) datos.set("equivalente", equivalente);
    datos.set("cuando", cuando || hoy);
    datos.set("closer", closer);
    if (conLead && !corregir) datos.set("lead", leadInicial);
    if (repetido) datos.set("confirmado", "1");
    if (corregir) datos.set("editar", "1");
    if (archivo) datos.set("comprobante", archivo, archivo.name);
    guardar(async () => {
      try {
        const respuesta = await fetch("/equipo/ingresos/guardar", { method: "POST", body: datos });
        const cuerpo = (await respuesta.json().catch(() => null)) as RespuestaIngreso | null;
        if (!cuerpo?.ok) {
          setFalla(cuerpo?.error ?? "No se guardó. Probá de nuevo en unos segundos.");
          setRepetido(Boolean(cuerpo && !cuerpo.ok && cuerpo.repetido));
          return;
        }
        router.refresh();
        // «null» after a correction that had nothing to send is not a failure.
        const entrega = !corregir || otroMail || otroTicket || cuerpo.entrega ? contarEntrega(cuerpo.entrega) : null;
        const donde = corregir ? "Cambios guardados." : cuerpo.lead ? `Guardado en el lead de ${cuerpo.lead}.` : "Guardado. Ese mail no tiene un lead: queda suelto en la lista.";
        const sinTelefono = cuerpo.sinTelefono && "El WhatsApp no se guardó: falta actualizar la base de datos.";
        onListo({ texto: [donde, sinTelefono, entrega?.texto].filter(Boolean).join(" "), mal: cuerpo.sinTelefono || Boolean(entrega?.mal) });
        if (corregir) return;
        // The next payment is another form: it gets its own id.
        setId(nuevoId());
        setEmail("");
        setNombre("");
        setTelefono("");
        setMedio("");
        setQue("");
        setMonto("");
        setEquivalente("");
        setCuando("");
        setRepetido(false);
        setConLead(false);
        setArchivo(null);
        setVuelta((n) => n + 1);
      } catch {
        // Nothing arrived, or the answer did not: sending it again with the same id never saves it twice.
        setFalla("No se pudo conectar. Probá de nuevo: no se va a guardar dos veces.");
      }
    });
  }

  return (
    <form onSubmit={enviar} onChange={() => setRepetido(false)}>
      <div className="space-y-6 px-5 pb-6 pt-1">
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo nombre="Nombre y apellido">
            <input type="text" autoComplete="off" required maxLength={100} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ana López" className={`${CAMPO} ${ALTO}`} />
          </Campo>
          <Campo nombre="WhatsApp, con código de área">
            <input
              type="tel"
              inputMode="tel"
              autoComplete="off"
              required
              maxLength={30}
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="11 2345-6789, o +34… si es de afuera"
              className={`${CAMPO} ${ALTO}`}
            />
          </Campo>
          <Campo nombre="Mail de quien pagó" ancho="sm:col-span-2">
            <input
              type="email"
              inputMode="email"
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="off"
              spellCheck={false}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nombre@mail.com"
              className={`${CAMPO} ${ALTO}`}
            />
            {conLead && !corregir && leadNombre && <span className="mt-1 block text-sm text-slate-600">Se va a sumar a la ficha de {leadNombre}. Podés poner el mail con el que pagó.</span>}
          </Campo>
        </div>

        <fieldset>
          <legend className="text-sm text-slate-600">Qué pagó</legend>
          <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
            {(Object.entries(TICKETS) as [Ticket, (typeof TICKETS)[Ticket]][]).map(([ticket, { nombre, detalle, precio }]) => (
              <Opcion key={ticket} grupo="que" elegida={que === ticket} onElegir={() => elegir(ticket, pagoEn)}>
                <span className="min-w-0 grow">
                  <span className="block font-medium">{nombre}</span>
                  <span className="block text-slate-600">{detalle}</span>
                </span>
                <span className="shrink-0 font-semibold tabular-nums">USD {DOLARES.format(precio)}</span>
              </Opcion>
            ))}
            <Opcion grupo="que" elegida={que === "reserva"} onElegir={() => elegir("reserva", "ars")}>
              <span className="min-w-0 grow">
                <span className="block font-medium">Reserva</span>
                <span className="block text-slate-600">Para guardar su lugar, en pesos</span>
              </span>
            </Opcion>
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={campoMonto} className="mb-1 block text-sm text-slate-600">
              Cuánto pagó, en {moneda === "usd" ? "dólares" : "pesos"}
            </label>
            <div className="flex gap-2">
              <CampoMonto id={campoMonto} valor={monto} onCambio={setMonto} placeholder={moneda === "usd" ? "777" : "150.000"} className={`${CAMPO} ${ALTO} min-w-0`} />
              <div role="group" aria-label="Moneda" className="flex shrink-0 gap-1 rounded-lg bg-slate-100 p-1">
                {(
                  [
                    ["ars", "Pesos"],
                    ["usd", "Dólares"],
                  ] as const
                ).map(([id, nombre]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={moneda === id}
                    disabled={que === "reserva" && id === "usd"}
                    onClick={() => (que === "" ? setPagoEn(id) : elegir(que, id))}
                    className="rounded-md px-2.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 disabled:opacity-50 aria-pressed:bg-white aria-pressed:text-slate-900 aria-pressed:shadow-sm"
                  >
                    {nombre}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {pideEquivalente && (
            <Campo nombre="Cuántos dólares son" ayuda={que === "reserva" ? "Lo que valían ese día." : "Si pagó solo una parte, poné cuántos dólares son."}>
              <CampoMonto valor={equivalente} onCambio={setEquivalente} placeholder="187" className={`${CAMPO} ${ALTO}`} />
            </Campo>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Campo nombre="Cuándo pagó">
            <input type="date" required max={hoy} value={cuando || hoy} onChange={(e) => setCuando(e.target.value)} className={`${CAMPO} ${ALTO}`} />
          </Campo>
          <Campo nombre="Cómo pagó">
            <select value={medio} onChange={(e) => setMedio(e.target.value as Medio | "")} className={`${CAMPO} ${ALTO}`}>
              <option value="">Elegí una opción</option>
              {Object.entries(MEDIOS).map(([cual, texto]) => (
                <option key={cual} value={cual}>
                  {texto}
                </option>
              ))}
            </select>
          </Campo>
          <Campo nombre="Quién lo carga">
            <select value={closer} onChange={(e) => setElegido(e.target.value as Closer | "")} className={`${CAMPO} ${ALTO}`}>
              <option value="">Elegí tu nombre</option>
              {Object.entries(CLOSERS).map(([cual, nombre]) => (
                <option key={cual} value={cual}>
                  {nombre}
                </option>
              ))}
            </select>
          </Campo>
        </div>

        <div>
          <Campo nombre="Comprobante, en PDF o foto" ayuda={fila?.comprobante ? "Ya tiene uno. Si adjuntás otro, lo reemplaza." : undefined}>
            <input
              key={vuelta}
              type="file"
              accept="application/pdf,image/*"
              onChange={(e) => void elegirArchivo(e.target.files?.[0])}
              className={`${CAMPO} ${ALTO} cursor-pointer py-1 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-slate-800 max-sm:py-1.5`}
            />
          </Campo>
          <p role="status" className="mt-1 flex items-center gap-1.5 text-sm text-slate-600 empty:hidden">
            {preparando ? (
              "Preparando el archivo…"
            ) : archivo ? (
              <>
                <Paperclip aria-hidden className="h-4 w-4 shrink-0" /> Listo para guardar: {tamano(archivo.size)}
              </>
            ) : null}
          </p>
        </div>
      </div>

      {/* What saving does, next to the button that does it. */}
      <div className="sticky bottom-0 border-t border-slate-200 bg-white px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        {falla && (
          <p role="alert" className="mb-3 text-sm font-medium text-red-700">
            {falla}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <p className={`min-w-0 grow basis-64 text-sm ${fila && !otroMail && !otroTicket ? "text-slate-600" : "text-amber-900"}`}>
            {!fila
              ? "Revisá que el mail esté bien escrito: con ese mail se le da el acceso en Tiendup."
              : otroMail
                ? "Cambiaste el mail: avisá para pasar su acceso de Tiendup al mail nuevo."
                : otroTicket
                  ? "Cambiaste lo que pagó: avisá para ajustar su acceso en Tiendup."
                  : ""}
          </p>
          {corregir && (
            <button type="button" disabled={guardando} onClick={corregir.onAnular} className={`${BOTON} text-red-700 hover:bg-red-50`}>
              Anular
            </button>
          )}
          <button type="submit" disabled={!listo || guardando || preparando} className={`${BOTON} grow bg-blue-600 text-white hover:bg-blue-700 sm:grow-0`}>
            {guardando ? "Guardando…" : repetido ? "Guardar igual" : fila ? "Guardar cambios" : "Guardar ingreso"}
          </button>
        </div>
      </div>
    </form>
  );
}

function Campo({ nombre, ayuda, ancho = "", children }: { nombre: string; ayuda?: string; ancho?: string; children: ReactNode }) {
  return (
    <label className={`block min-w-0 ${ancho}`}>
      <span className="mb-1 block text-sm text-slate-600">{nombre}</span>
      {children}
      {ayuda && <span className="mt-1 block text-sm text-slate-600">{ayuda}</span>}
    </label>
  );
}

/** The same columns for the titles and for every row. */
const COLUMNAS = "@4xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.7fr)_8.5rem] gap-x-6";

/** One payment: who, what, when, and whether something is missing. On the phone, one thing under the other. */
function Fila({ fila: f, tiendup, onEditar }: { fila: FilaIngreso; tiendup: boolean; onEditar: () => void }) {
  const nombre = f.nombre || f.lead?.nombre || f.email;
  const tachado = f.anulada ? "line-through opacity-60" : "";
  // It can be joined to a lead with another name: somebody else paid for her.
  const deOtra = f.lead && f.nombre && plano(f.lead.nombre) !== plano(f.nombre) ? f.lead.nombre : "";
  const pesos = f.pesos !== null && !f.que.includes(enPesos(f.pesos)) && enPesos(f.pesos);
  const ICONO = "grid h-11 w-11 place-items-center rounded-lg transition-colors hover:bg-slate-100 sm:h-9 sm:w-9";
  const chat = useLinkChat(f.chat);
  return (
    <li className={`grid grid-cols-[minmax(0,1fr)_auto] gap-y-1 px-4 py-3 text-sm text-slate-600 @4xl:items-center ${COLUMNAS}`}>
      <div className={`min-w-0 ${tachado}`}>
        <p className="font-medium text-slate-900 [overflow-wrap:anywhere]">
          {f.lead ? (
            <Link href={`/equipo?lead=${f.lead.id}`} prefetch={false} className="underline-offset-2 hover:text-blue-700 hover:underline">
              {nombre}
            </Link>
          ) : (
            nombre
          )}
        </p>
        <p className="[overflow-wrap:anywhere]">{[nombre !== f.email && f.email, !f.lead && "Sin lead", deOtra && `Lead: ${deOtra}`].filter(Boolean).join(" · ")}</p>
      </div>
      <div className={`flex min-w-0 flex-wrap gap-x-2 @max-4xl:col-span-2 @max-4xl:row-start-2 @4xl:block ${tachado}`}>
        <p className="font-medium text-slate-900">{f.que}</p>
        <p className="tabular-nums">{[f.dolares !== null && `USD ${DOLARES.format(f.dolares)}`, pesos].filter(Boolean).join(" · ") || (f.pesos === null && "Sin monto")}</p>
      </div>
      <div className={`flex min-w-0 flex-wrap gap-x-2 @max-4xl:col-span-2 @max-4xl:row-start-3 @4xl:block ${tachado}`}>
        <p className="tabular-nums">{f.cuando}</p>
        <p>{[f.medio, f.cargo && CLOSERS[f.cargo]].filter(Boolean).join(" · ")}</p>
      </div>
      <div className="min-w-0 @max-4xl:col-span-2 @max-4xl:row-start-4">{f.anulada ? <span className="font-medium text-red-700">Anulado</span> : f.editar && <Entregas fila={f} tiendup={tiendup} />}</div>
      <div className="flex items-center justify-end @max-4xl:col-start-2 @max-4xl:row-start-1 @4xl:grid @4xl:grid-cols-[2.25rem_2.25rem_4rem]">
        {chat && (
          <a href={chat} target="_blank" rel="noreferrer" title={`WhatsApp ${f.telefono}`} className={`${ICONO} text-emerald-700`}>
            <MessageCircle aria-hidden className="h-4 w-4" />
            <span className="sr-only">
              Abrir el WhatsApp de {nombre}, {f.telefono}
            </span>
          </a>
        )}
        {f.comprobante && (
          <a href={`/equipo/ingresos/comprobante/${f.pago}`} target="_blank" rel="noreferrer" title="Ver comprobante" className={`${ICONO} text-slate-600 @4xl:col-start-2`}>
            <FileText aria-hidden className="h-4 w-4" />
            <span className="sr-only">Ver el comprobante de {nombre}</span>
          </a>
        )}
        {f.editar && (
          <button type="button" onClick={onEditar} aria-label={`Editar el ingreso de ${nombre}`} className="min-h-11 rounded-lg px-2.5 font-medium text-blue-700 transition-colors hover:bg-blue-50 sm:min-h-9 @4xl:col-start-3">
            Editar
          </button>
        )}
      </div>
    </li>
  );
}

/** Quiet when she has the course. If not, it says so, next to the way to do it. The mail is left out (see contarEntrega). */
function Entregas({ fila: f, tiendup }: { fila: FilaIngreso; tiendup: boolean }) {
  const [trabajando, trabajar] = useTransition();
  const [aviso, setAviso] = useState("");
  const accion = "min-h-11 rounded-lg px-1.5 font-medium text-blue-700 disabled:opacity-50 sm:min-h-8";
  if (f.acceso)
    return (
      <p className="flex items-center gap-1.5 text-emerald-800">
        <Check aria-hidden className="h-4 w-4 shrink-0" /> Curso dado
      </p>
    );
  return (
    <div className="flex flex-wrap items-center gap-x-2">
      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-medium text-amber-900">Falta el curso</span>
      {tiendup && (
        <button
          type="button"
          disabled={trabajando}
          onClick={() =>
            trabajar(async () => {
              const r = await reintentarEntrega(f.pago).catch(() => null);
              setAviso(r ? contarEntrega(r).texto : "No se pudo. Probá de nuevo.");
            })
          }
          className={accion}
        >
          {trabajando ? "Un momento…" : "Reintentar"}
        </button>
      )}
      {!f.acceso && !tiendup && (
        <button
          type="button"
          disabled={trabajando}
          title="Ya le diste el acceso a mano en Tiendup"
          onClick={() =>
            trabajar(async () => {
              setAviso((await marcarAccesoDado(f.pago).catch(() => false)) ? "" : "No se pudo marcar. Probá de nuevo.");
            })
          }
          className={accion}
        >
          Ya se lo di
        </button>
      )}
      <span role="status" className="basis-full text-slate-700 empty:hidden">
        {aviso}
      </span>
    </div>
  );
}

/** The 3-month access of the USD 247 ticket: nobody cuts it by itself, so the team does it by hand in Tiendup. */
function Terminan({ filas }: { filas: FilaVencimiento[] }) {
  const [trabajando, trabajar] = useTransition();
  const [falla, setFalla] = useState(false);
  const activas = filas.filter((f) => !f.cortada);
  const cortadas = filas.filter((f) => f.cortada);
  const urgentes = activas.filter((f) => f.urgente).length;
  const cambiar = (f: FilaVencimiento, cortada: boolean) =>
    trabajar(async () => {
      setFalla(!(await cortarAcceso(f.pagos, cortada).catch(() => false)));
    });
  const linea = (f: FilaVencimiento) => (
    <li key={f.clave} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2 text-sm">
      <p className="min-w-0 grow [overflow-wrap:anywhere]">
        <span className="font-medium text-slate-900">{f.nombre || f.email}</span>
        {f.nombre && <span className="block text-slate-600">{f.email}</span>}
      </p>
      <p className="text-slate-700">
        {f.cortada ? `Terminaba el ${f.fin}` : f.vencido ? `Terminó el ${f.fin}` : `Termina el ${f.fin}`}
        {f.urgente && !f.cortada && <span className="ml-2 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-800">Cortar en Tiendup</span>}
      </p>
      <button type="button" disabled={trabajando} onClick={() => cambiar(f, !f.cortada)} className={`${BOTON_CLARO} disabled:opacity-50`}>
        {f.cortada ? "Deshacer" : "Ya lo corté"}
      </button>
    </li>
  );
  return (
    <details open={urgentes > 0} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <summary className="flex min-h-6 cursor-pointer items-center gap-2 text-sm font-semibold text-slate-900">
        Accesos que terminan <span className="font-normal tabular-nums text-slate-600">{activas.length}</span>
        {urgentes > 0 && <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-800">{urgentes} para cortar</span>}
      </summary>
      <p className="mt-2 text-sm text-slate-600">El ticket de USD 247 dura 3 meses desde su primer pago y nadie lo corta solo: hay que sacarlo a mano en Tiendup.</p>
      {falla && (
        <p role="alert" className="mt-2 text-sm font-medium text-red-700">
          No se guardó. Probá de nuevo.
        </p>
      )}
      {activas.length === 0 ? <p className="mt-3 text-sm text-slate-600">No hay accesos por cortar.</p> : <ul className="mt-2 divide-y divide-slate-100">{activas.map(linea)}</ul>}
      {cortadas.length > 0 && (
        <details className="mt-3">
          <summary className="min-h-11 cursor-pointer text-sm font-medium text-slate-700 sm:min-h-9">Ya cortados {cortadas.length}</summary>
          <ul className="divide-y divide-slate-100">{cortadas.map(linea)}</ul>
        </details>
      )}
    </details>
  );
}

/** Asks before voiding: it takes the payment out of every total. */
function Anular({ fila, onSalir }: { fila: FilaIngreso; onSalir: () => void }) {
  const [anulando, anular] = useTransition();
  const [falla, setFalla] = useState("");
  return (
    <div className="px-5 pb-5">
      <p className="text-sm font-medium [overflow-wrap:anywhere]">
        {fila.nombre || fila.email} · {fila.que}
      </p>
      <p className="mt-3 text-sm text-slate-600">
        Deja de sumar y queda tachado en la lista, con su comprobante. El estado del lead no cambia: si hace falta, corregilo en su ficha. El acceso que ya tenga hay que sacarlo a mano en Tiendup.
      </p>
      {falla && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-700">
          {falla}
        </p>
      )}
      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onSalir} className={BOTON_CLARO}>
          Volver
        </button>
        <button
          type="button"
          disabled={anulando}
          onClick={() =>
            anular(async () => {
              const resultado = await anularIngreso(fila.pago).catch(() => "fallo" as const);
              if (resultado === "bien") onSalir();
              else setFalla(resultado === "sin-recalcular" ? "Se anuló, pero no se pudo corregir el monto de su ficha. Revisalo ahí." : "No se pudo anular. Probá de nuevo.");
            })
          }
          className={`${BOTON} bg-red-700 text-white hover:bg-red-800`}
        >
          {anulando ? "Anulando…" : "Anular ingreso"}
        </button>
      </div>
    </div>
  );
}
