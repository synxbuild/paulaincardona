"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { FileText, Paperclip, Search, X } from "lucide-react";
import { anularIngreso, cortarAcceso, marcarAccesoDado, reintentarEntrega } from "@/app/equipo/acciones";
import { CampoMonto } from "./CampoMonto";
import { Opcion } from "./CerrarLead";
import { CLOSERS, TICKETS, enPesos, type Closer, type Ticket } from "./contenido";
import { LIMITE_ARCHIVO, MEDIOS, leerCorreo, montoEnCampo, type Entrega, type FilaIngreso, type Medio, type Que, type RespuestaIngreso } from "./ingreso";
import type { FilaVencimiento } from "./vencimientos";
import { closerDelPerfil, usePerfil } from "./perfil";
import { ALTO, Avatar, BOTON, BOTON_CLARO, CAMPO, Seccion, Vacio } from "./piezas";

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

/** Payments that did not come through Whop: the form to load them, and below it every payment, from Whop and by hand. */
export function Ingresos({
  filas,
  terminan,
  tiendup,
  hoy,
  emailInicial,
  nombreInicial,
  telefonoInicial,
}: {
  filas: FilaIngreso[] | null;
  terminan: FilaVencimiento[];
  /** Hay clave de Tiendup: el acceso se da solo. Si no, se da a mano. */
  tiendup: boolean;
  hoy: string;
  emailInicial: string;
  nombreInicial: string;
  telefonoInicial: string;
}) {
  return (
    <main className="@container mx-auto w-full min-w-0 max-w-5xl space-y-6 p-4 pb-16 sm:p-6">
      <h1 className="text-2xl font-semibold tracking-tight">Ingresos</h1>
      <Seccion titulo="Ingreso manual">
        <p className="mb-5 max-w-xl text-sm text-slate-600">Para lo que se pagó por Mercado Pago, transferencia, efectivo… Lo que llega por Whop se anota solo.</p>
        <Formulario hoy={hoy} emailInicial={emailInicial} nombreInicial={nombreInicial} telefonoInicial={telefonoInicial} />
      </Seccion>
      <Terminan filas={terminan} />
      <Lista filas={filas} tiendup={tiendup} hoy={hoy} />
    </main>
  );
}

/** What happened with the mail and the access, in plain words. */
function contarEntrega(entrega: Entrega | null): { texto: string; mal: boolean } {
  if (!entrega) return { texto: "No se pudo comprobar el mail ni el acceso: tocá «Reintentar» en la lista.", mal: true };
  const mail = { hecho: "Mail de compra enviado.", fallo: "No se pudo mandar el mail: tocá «Reintentar» en la lista.", "sin-configurar": "El mail todavía no está configurado para esto." }[entrega.mail];
  const acceso = {
    hecho: "Acceso dado.",
    fallo: "No se pudo dar el acceso: tocá «Reintentar» en la lista.",
    "sin-configurar": "El acceso hay que darlo a mano en Tiendup.",
  }[entrega.acceso];
  return { texto: `${mail} ${acceso}`, mal: entrega.mail !== "hecho" || entrega.acceso !== "hecho" };
}

/** Loads a payment or, with «corregir», changes one that is already in the list. */
function Formulario({
  hoy,
  emailInicial,
  nombreInicial,
  telefonoInicial,
  corregir,
}: {
  hoy: string;
  emailInicial: string;
  nombreInicial: string;
  telefonoInicial: string;
  corregir?: { fila: FilaIngreso; onListo: () => void };
}) {
  const router = useRouter();
  const fila = corregir?.fila;
  const previo = fila?.editar;
  const campoArchivo = useId();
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
  const [aviso, setAviso] = useState<{ texto: string; mal: boolean } | null>(null);
  const [guardando, guardar] = useTransition();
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
    setAviso(null);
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
        if (corregir) {
          router.refresh();
          if (cuerpo.sinTelefono) setFalla("Se guardó todo menos el WhatsApp: falta actualizar la base de datos.");
          else corregir.onListo();
          return;
        }
        const { texto, mal } = contarEntrega(cuerpo.entrega);
        setAviso({ texto: `${cuerpo.lead ? `Guardado. Quedó en el lead de ${cuerpo.lead}.` : "Guardado. Ese mail no tiene un lead, así que queda suelto en la lista."}${cuerpo.sinTelefono ? " El WhatsApp no se guardó: falta actualizar la base de datos." : ""} ${texto}`, mal: mal || cuerpo.sinTelefono });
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
        setArchivo(null);
        setVuelta((n) => n + 1);
        router.refresh();
      } catch {
        // Nothing arrived, or the answer did not: sending it again with the same id never saves it twice.
        setFalla("No se pudo conectar. Probá de nuevo: no se va a guardar dos veces.");
      }
    });
  }

  return (
    <form onSubmit={enviar} onChange={() => setRepetido(false)} className="max-w-xl space-y-5">
      <label className="block">
        <span className="text-sm text-slate-600">Nombre y apellido</span>
        <input
          type="text"
          autoComplete="off"
          required
          maxLength={100}
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Ana López"
          className={`${CAMPO} ${ALTO} mt-1`}
        />
      </label>

      <label className="block">
        <span className="text-sm text-slate-600">Mail de quien pagó</span>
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
          className={`${CAMPO} ${ALTO} mt-1`}
        />
      </label>

      <label className="block">
        <span className="text-sm text-slate-600">WhatsApp</span>
        <input
          type="tel"
          inputMode="tel"
          autoComplete="off"
          required
          maxLength={30}
          value={telefono}
          onChange={(e) => setTelefono(e.target.value)}
          placeholder="11 2345-6789"
          className={`${CAMPO} ${ALTO} mt-1`}
        />
        <span className="mt-1 block text-sm text-slate-600">Con código de área. Si es de otro país, empezá con + y el código del país.</span>
      </label>

      <fieldset>
        <legend className="text-sm text-slate-600">Qué pagó</legend>
        <div className="mt-2 space-y-2">
          {(Object.entries(TICKETS) as [Ticket, (typeof TICKETS)[Ticket]][]).map(([ticket, { nombre, detalle, precio }]) => (
            <Opcion
              key={ticket}
              grupo="que"
              elegida={que === ticket}
              onElegir={() => elegir(ticket, pagoEn)}
            >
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
              <span className="block text-slate-600">Para guardar su lugar, en pesos. No suma a lo vendido hasta que paga el ticket</span>
            </span>
          </Opcion>
        </div>
      </fieldset>

      <div>
        <div role="group" aria-label="Moneda" className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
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
              className="min-h-11 rounded-md text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 disabled:opacity-50 aria-pressed:bg-white aria-pressed:text-slate-900 aria-pressed:shadow-sm"
            >
              {nombre}
            </button>
          ))}
        </div>
        <label className="mt-3 block">
          <span className="text-sm text-slate-600">Cuánto pagó, en {moneda === "usd" ? "dólares" : "pesos"}</span>
          <CampoMonto valor={monto} onCambio={setMonto} placeholder={moneda === "usd" ? "Por ejemplo: 777" : "Por ejemplo: 150.000"} className={`${CAMPO} ${ALTO} mt-1`} />
        </label>
        {pideEquivalente && (
          <label className="mt-3 block">
            <span className="text-sm text-slate-600">Cuántos dólares son</span>
            <CampoMonto valor={equivalente} onCambio={setEquivalente} placeholder="Por ejemplo: 187" className={`${CAMPO} ${ALTO} mt-1`} />
            <span className="mt-1 block text-sm text-slate-600">{que === "reserva" ? "El panel suma todo en dólares: poné lo que valía ese día." : "Si pagó el ticket completo, dejá el precio. Si pagó una parte, poné cuántos dólares son."}</span>
          </label>
        )}
      </div>

      <label className="block">
        <span className="text-sm text-slate-600">Cuándo pagó</span>
        <input type="date" required max={hoy} value={cuando || hoy} onChange={(e) => setCuando(e.target.value)} className={`${CAMPO} ${ALTO} mt-1`} />
      </label>

      <label className="block">
        <span className="text-sm text-slate-600">Cómo pagó</span>
        <select value={medio} onChange={(e) => setMedio(e.target.value as Medio | "")} className={`${CAMPO} ${ALTO} mt-1`}>
          <option value="">Elegí una opción</option>
          {Object.entries(MEDIOS).map(([cual, texto]) => (
            <option key={cual} value={cual}>
              {texto}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-sm text-slate-600">Quién lo carga</span>
        <select value={closer} onChange={(e) => setElegido(e.target.value as Closer | "")} className={`${CAMPO} ${ALTO} mt-1`}>
          <option value="">Elegí tu nombre</option>
          {Object.entries(CLOSERS).map(([cual, nombre]) => (
            <option key={cual} value={cual}>
              {nombre}
            </option>
          ))}
        </select>
      </label>

      <div>
        <label htmlFor={campoArchivo} className="text-sm font-medium text-slate-900">
          Comprobante
        </label>
        <p className="mt-0.5 text-sm text-slate-600">
          {fila?.comprobante ? "Ya tiene uno. Si adjuntás otro, lo reemplaza." : "Adjuntalo: queda guardado y se puede abrir cuando haga falta."} PDF, o foto o captura.
        </p>
        <input
          key={vuelta}
          id={campoArchivo}
          type="file"
          accept="application/pdf,image/*"
          onChange={(e) => void elegirArchivo(e.target.files?.[0])}
          className={`${CAMPO} ${ALTO} mt-2 cursor-pointer py-1.5 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-slate-800`}
        />
        <p role="status" className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600">
          {preparando ? (
            "Preparando el archivo…"
          ) : archivo ? (
            <>
              <Paperclip aria-hidden className="h-4 w-4 shrink-0" /> Listo para guardar: {tamano(archivo.size)}
            </>
          ) : null}
        </p>
      </div>

      <p className={`rounded-lg px-3 py-2 text-sm ${fila && !otroMail && !otroTicket ? "bg-slate-50 text-slate-700" : "bg-amber-50 text-amber-950"}`}>
        {!fila
          ? "Al guardar se manda el mail de compra a ese mail y se le da el acceso al curso. Revisá que esté bien escrito."
          : otroMail
            ? "Al guardar se manda el mail de compra al mail nuevo y se le da el acceso. Lo que ya recibió el mail anterior no se deshace: sacale el acceso a mano en Tiendup."
            : otroTicket
              ? "Al guardar se le manda el mail de compra de lo que elegiste ahora."
              : "Este cambio no le manda ningún mail."}
      </p>

      {falla && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {falla}
        </p>
      )}
      {aviso && (
        <p role="status" className={`text-sm font-medium ${aviso.mal ? "text-amber-900" : "text-emerald-800"}`}>
          {aviso.texto}
        </p>
      )}
      <button type="submit" disabled={!listo || guardando || preparando} className={`${BOTON} w-full bg-blue-600 text-white hover:bg-blue-700 sm:w-auto`}>
        {guardando ? "Guardando…" : repetido ? "Guardar igual" : fila ? "Guardar cambios" : "Guardar ingreso"}
      </button>
    </form>
  );
}

function Lista({ filas, tiendup, hoy }: { filas: FilaIngreso[] | null; tiendup: boolean; hoy: string }) {
  const [texto, setTexto] = useState("");
  const [aEditar, setAEditar] = useState<FilaIngreso | null>(null);
  const [aAnular, setAAnular] = useState<FilaIngreso | null>(null);
  if (!filas) return <Vacio titulo="No se pudo leer la lista" texto="Probá de nuevo en unos segundos. No se perdió nada." />;
  const palabras = plano(texto).split(/\s+/).filter(Boolean);
  const visibles = filas.filter((f) => {
    const datos = plano(`${f.email} ${f.nombre} ${f.lead?.nombre ?? ""} ${f.telefono}`);
    return palabras.every((p) => datos.includes(p));
  });

  return (
    <section aria-labelledby="todos-los-ingresos" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="todos-los-ingresos" className="text-sm font-semibold text-slate-900">
          Todos los ingresos <span className="font-normal tabular-nums text-slate-600">{filas.length}</span>
        </h2>
        <label className="relative w-full sm:w-72">
          <span className="sr-only">Buscar por mail o nombre</span>
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Mail o nombre" className={`${CAMPO} ${ALTO} pl-9`} />
        </label>
      </div>
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        {visibles.length === 0 ? (
          <Vacio titulo={filas.length === 0 ? "Todavía no hay ingresos" : "Nada con esa búsqueda"} texto={filas.length === 0 ? "Los de Whop aparecen solos. Los otros, cargalos arriba." : "Probá con otro mail o nombre."} />
        ) : (
          <ul className="divide-y divide-slate-100">
            {visibles.map((f) => (
              <Fila key={f.pago} fila={f} tiendup={tiendup} onEditar={() => setAEditar(f)} onAnular={() => setAAnular(f)} />
            ))}
          </ul>
        )}
      </div>
      <p className="text-sm text-slate-600">Se muestran los 1.000 más nuevos.</p>
      <Editar fila={aEditar} hoy={hoy} onSalir={() => setAEditar(null)} />
      <Anular fila={aAnular} onSalir={() => setAAnular(null)} />
    </section>
  );
}

function Fila({ fila: f, tiendup, onEditar, onAnular }: { fila: FilaIngreso; tiendup: boolean; onEditar: () => void; onAnular: () => void }) {
  const tachado = f.anulada ? "text-slate-500 line-through" : "";
  return (
    <li className="grid gap-x-4 gap-y-2 px-4 py-3 md:grid-cols-[7.5rem_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,auto)] md:items-start">
      <p className={`text-sm tabular-nums text-slate-600 ${tachado}`}>{f.cuando}</p>
      <div className={`min-w-0 text-sm ${tachado}`}>
        <p className="font-medium text-slate-900 [overflow-wrap:anywhere]">{f.nombre || f.email}</p>
        {f.nombre && <p className="text-slate-600 [overflow-wrap:anywhere]">{f.email}</p>}
        <p className="mt-0.5 text-slate-600">
          {f.lead ? (
            <Link href={`/equipo?lead=${f.lead.id}`} className="font-medium text-blue-700 underline-offset-2 hover:underline">
              {f.lead.nombre}
            </Link>
          ) : (
            "Sin lead"
          )}
          {f.chat && (
            <>
              {" · "}
              <a href={f.chat} target="_blank" rel="noreferrer" className="font-medium text-emerald-800 underline-offset-2 hover:underline">
                WhatsApp {f.telefono}
              </a>
            </>
          )}
        </p>
      </div>
      <div className={`min-w-0 text-sm ${tachado}`}>
        <p className="font-medium text-slate-900">{f.que}</p>
        <p className="mt-0.5 tabular-nums text-slate-600">
          {[f.dolares !== null && `USD ${DOLARES.format(f.dolares)}`, f.pesos !== null && (f.dolares !== null ? `pagó ${enPesos(f.pesos)}` : enPesos(f.pesos))].filter(Boolean).join(" · ") || "Sin monto"}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm md:justify-end">
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${f.origen === "manual" ? "bg-amber-50 text-amber-900" : "bg-slate-100 text-slate-700"}`}>{f.origen === "manual" ? f.medio || "A mano" : "Whop"}</span>
        {f.anulada && <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-800">Anulado</span>}
        {f.cargo && (
          <span className="text-slate-600">
            <Avatar closer={f.cargo} conNombre />
          </span>
        )}
        {f.comprobante && (
          <a href={`/equipo/ingresos/comprobante/${f.pago}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-medium text-blue-700 sm:min-h-9">
            <FileText aria-hidden className="h-4 w-4" /> Ver comprobante
          </a>
        )}
        {f.editar && (
          <>
            <button type="button" onClick={onEditar} aria-label={`Editar el ingreso de ${f.nombre || f.email}`} className="inline-flex min-h-11 items-center px-1 font-medium text-blue-700 sm:min-h-9">
              Editar
            </button>
            <button type="button" onClick={onAnular} aria-label={`Anular el ingreso de ${f.nombre || f.email}`} className="inline-flex min-h-11 items-center px-1 font-medium text-red-700 sm:min-h-9">
              Anular
            </button>
          </>
        )}
      </div>
      {f.origen === "manual" && !f.anulada && <Entregas fila={f} tiendup={tiendup} />}
    </li>
  );
}

/** Whether the purchase mail and the access went out, and the way to do what is missing. */
function Entregas({ fila: f, tiendup }: { fila: FilaIngreso; tiendup: boolean }) {
  const [trabajando, trabajar] = useTransition();
  const [aviso, setAviso] = useState("");
  const falta = !f.mail || !f.acceso;
  const pastilla = (listo: boolean, si: string, no: string) => (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${listo ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>{listo ? si : no}</span>
  );
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm md:col-span-full">
      {pastilla(f.mail, "Mail enviado", "Falta el mail")}
      {pastilla(f.acceso, "Acceso dado", "Falta el acceso")}
      {falta && (
        <button
          type="button"
          disabled={trabajando}
          onClick={() =>
            trabajar(async () => {
              const r = await reintentarEntrega(f.pago).catch(() => null);
              setAviso(r ? contarEntrega(r).texto : "No se pudo. Probá de nuevo.");
            })
          }
          className="inline-flex min-h-11 items-center px-1 font-medium text-blue-700 disabled:opacity-50 sm:min-h-9"
        >
          {trabajando ? "Reintentando…" : "Reintentar"}
        </button>
      )}
      {!f.acceso && !tiendup && (
        <>
          <span className="text-slate-600">El acceso hay que darlo a mano en Tiendup.</span>
          <button
            type="button"
            disabled={trabajando}
            onClick={() =>
              trabajar(async () => {
                setAviso((await marcarAccesoDado(f.pago).catch(() => false)) ? "" : "No se pudo marcar. Probá de nuevo.");
              })
            }
            className="inline-flex min-h-11 items-center px-1 font-medium text-blue-700 disabled:opacity-50 sm:min-h-9"
          >
            Ya se lo di
          </button>
        </>
      )}
      {aviso && (
        <span role="status" className="text-slate-700">
          {aviso}
        </span>
      )}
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

/** The same form, with what was loaded already in it. */
function Editar({ fila, hoy, onSalir }: { fila: FilaIngreso | null; hoy: string; onSalir: () => void }) {
  const ventana = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (fila) ventana.current?.showModal();
    else ventana.current?.close();
  }, [fila]);

  return (
    <dialog
      ref={ventana}
      aria-labelledby="editar-ingreso"
      onClose={onSalir}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(36rem,calc(100vw-2rem))] overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white p-5 text-slate-900 backdrop:bg-slate-900/50"
    >
      {fila && (
        <>
          <div className="mb-5 flex items-start justify-between gap-3">
            <h2 id="editar-ingreso" className="text-xl font-semibold tracking-tight">
              Editar ingreso
            </h2>
            <button type="button" onClick={onSalir} className="-mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100">
              <X aria-hidden className="h-5 w-5" />
              <span className="sr-only">Salir sin guardar</span>
            </button>
          </div>
          <Formulario key={fila.pago} hoy={hoy} emailInicial={fila.email} nombreInicial={fila.nombre} telefonoInicial={fila.telefono} corregir={{ fila, onListo: onSalir }} />
        </>
      )}
    </dialog>
  );
}

/** Asks before voiding: it takes the payment out of every total. */
function Anular({ fila, onSalir }: { fila: FilaIngreso | null; onSalir: () => void }) {
  const ventana = useRef<HTMLDialogElement>(null);
  const [anulando, anular] = useTransition();
  const [falla, setFalla] = useState("");

  useEffect(() => {
    if (fila) ventana.current?.showModal();
    else ventana.current?.close();
  }, [fila]);

  return (
    <dialog
      ref={ventana}
      aria-labelledby="anular-ingreso"
      onClose={() => {
        setFalla("");
        onSalir();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100vw-2rem))] overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white p-5 text-slate-900 backdrop:bg-slate-900/50"
    >
      {fila && (
        <div>
          <div className="flex items-start justify-between gap-3">
            <h2 id="anular-ingreso" className="text-xl font-semibold tracking-tight">
              ¿Anular este ingreso?
            </h2>
            <button type="button" onClick={onSalir} className="-mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100">
              <X aria-hidden className="h-5 w-5" />
              <span className="sr-only">Salir sin anular</span>
            </button>
          </div>
          <p className="mt-3 text-sm font-medium [overflow-wrap:anywhere]">
            {fila.email} · {fila.que}
          </p>
          <p className="mt-3 text-sm text-slate-600">
            Sale de los totales, de la ficha y de las métricas. En la lista queda como «Anulado», con su comprobante. El estado del lead no cambia: si hace falta, corregilo en su ficha. El mail ya enviado y el acceso ya dado no se deshacen: sacalo a mano en Tiendup.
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
      )}
    </dialog>
  );
}
