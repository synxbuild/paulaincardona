"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Banknote, BarChart3, Bell, Headphones, LogOut, Map as Mapa, RefreshCw, Users } from "lucide-react";
import { salir } from "@/app/equipo/acciones";
import { CLOSERS, PERFIL, type Closer } from "./contenido";
import type { Lead } from "./lead";
import { closerDelPerfil, elegirPerfil, leToca, usePerfil } from "./perfil";
import { Avatar, BOTON_CLARO } from "./piezas";

const PAGINAS = [
  { href: "/equipo", nombre: "Leads", Icono: Users },
  { href: "/equipo/metricas", nombre: "Métricas", Icono: BarChart3 },
  { href: "/equipo/ingresos", nombre: "Ingresos", Icono: Banknote },
  { href: "/equipo/roadmaps", nombre: "Roadmaps", Icono: Mapa },
  { href: "/equipo/hipnosis", nombre: "Hipnosis", Icono: Headphones },
] as const;

/** «Leads» is the root of the panel; the others also cover their sub-sections. */
const esta = (ruta: string, href: string) => ruta === href || (href !== "/equipo" && ruta.startsWith(`${href}/`));

/** New leads show up by themselves while the panel is on screen, or behind other tabs if notices are on. */
const CADA_MS = 45_000;

/** One row of the menu: icon and name. */
const OPCION =
  "flex min-h-11 items-center gap-2 rounded-lg px-2.5 sm:gap-3 sm:px-3.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 md:min-h-10 md:w-full";

/** Phones have no notices from a web page: there it says «denied» and the button does not show. */
const permiso = () => (typeof window !== "undefined" && "Notification" in window ? Notification.permission : "denied");

export type SinAtender = Pick<Lead, "id" | "nombre" | "inversion" | "asignada">;

/** The panel's menu: on the left, with «Cerrar sesión» at the bottom. On the phone, a bar on top. */
export function Barra({ sinAtender }: { sinAtender: SinAtender[] | null }) {
  const ruta = usePathname();
  const router = useRouter();
  const perfil = usePerfil();
  const mio = closerDelPerfil(perfil);
  const [actualizando, actualizar] = useTransition();
  const cuantos = (sinAtender ?? []).filter((l) => leToca(l, mio)).length;
  const pagina = ruta === "/equipo/roadmaps/metricas" ? "Métricas del roadmap" : (PAGINAS.find((p) => esta(ruta, p.href))?.nombre ?? "Panel");

  useEffect(() => {
    const traer = () => {
      if (document.visibilityState === "visible" || permiso() === "granted") router.refresh();
    };
    const reloj = window.setInterval(traer, CADA_MS);
    document.addEventListener("visibilitychange", traer);
    return () => {
      window.clearInterval(reloj);
      document.removeEventListener("visibilitychange", traer);
    };
  }, [router]);

  // On every render: each refresh of the page puts its own title back.
  useEffect(() => {
    document.title = `${cuantos > 0 ? `(${cuantos}) ` : ""}${pagina} · Panel de Paula Incardona`;
  });

  useAvisos(sinAtender, mio, (id) => router.push(`/equipo?lead=${id}`));

  return (
    <header className="relative flex h-14 shrink-0 items-center border-b border-slate-200 bg-white px-2 md:h-full md:w-52 md:flex-col md:items-stretch md:overflow-y-auto md:border-b-0 md:border-r md:p-3">
      <ElegirPerfil abierto={perfil === null} />
      <div className="hidden px-3.5 pb-6 pt-2 md:block">
        <p className="text-sm font-semibold text-slate-900">Paula Incardona</p>
        <p className="text-xs text-slate-600">Panel del equipo</p>
      </div>
      <nav aria-label="Panel" className="flex min-w-0 gap-1 max-md:overflow-x-auto max-md:[scrollbar-width:none] md:flex-col">
        {PAGINAS.map(({ href, nombre, Icono }) => (
          <Link
            key={href}
            href={href}
            aria-current={esta(ruta, href) ? "page" : undefined}
            className={`${OPCION} aria-[current=page]:bg-slate-100 aria-[current=page]:text-slate-900`}
          >
            <Icono aria-hidden className="h-4 w-4 shrink-0 max-sm:hidden" />
            {nombre}
            {href === "/equipo" && cuantos > 0 && (
              <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-semibold tabular-nums text-white md:ml-auto">
                {cuantos > 99 ? "99+" : cuantos}
                <span className="sr-only"> sin atender</span>
              </span>
            )}
          </Link>
        ))}
      </nav>
      <div className="ml-auto flex gap-1 md:ml-0 md:mt-auto md:flex-col md:border-t md:border-slate-200 md:pt-3">
        <ActivarAvisos />
        <button type="button" onClick={() => elegirPerfil(null)} title="Cambiar de perfil" className={OPCION}>
          {mio ? <Avatar closer={mio} /> : <Users aria-hidden className="h-4 w-4 shrink-0" />}
          <span aria-hidden={mio !== null} className={mio ? "hidden md:inline" : "sr-only md:not-sr-only"}>
            {mio ? CLOSERS[mio] : "Todo el equipo"}
          </span>
        </button>
        <button type="button" onClick={() => actualizar(() => router.refresh())} disabled={actualizando} className={`${OPCION} max-md:hidden`}>
          <RefreshCw aria-hidden className={`h-4 w-4 shrink-0 ${actualizando ? "motion-safe:animate-spin" : ""}`} />
          Actualizar
        </button>
        <form action={salir}>
          <button type="submit" className={OPCION}>
            <LogOut aria-hidden className="h-4 w-4 shrink-0" />
            <span className="sr-only md:not-sr-only">Cerrar sesión</span>
          </button>
        </form>
      </div>
    </header>
  );
}

/** The first time in this browser, and to change it later. «Escape» is the same as looking after everyone. */
function ElegirPerfil({ abierto }: { abierto: boolean }) {
  const ventana = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (abierto) ventana.current?.showModal();
    else ventana.current?.close();
  }, [abierto]);

  return (
    <dialog
      ref={ventana}
      aria-labelledby="quien-sos"
      onCancel={() => elegirPerfil("todo")}
      className="m-auto w-[min(24rem,calc(100vw-2rem))] rounded-xl border border-slate-200 bg-white p-5 text-slate-900 backdrop:bg-slate-900/50"
    >
      <h2 id="quien-sos" className="text-xl font-semibold tracking-tight">
        {PERFIL.titulo}
      </h2>
      <p className="mt-1 text-sm text-slate-600">{PERFIL.texto}</p>
      <div className="mt-5 grid grid-cols-2 gap-2">
        {(Object.entries(CLOSERS) as [Closer, string][]).map(([id, nombre]) => (
          <button key={id} type="button" onClick={() => elegirPerfil(id)} className={`${BOTON_CLARO} justify-start`}>
            <span aria-hidden>
              <Avatar closer={id} />
            </span>
            {nombre}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => elegirPerfil("todo")} className={`${BOTON_CLARO} mt-2 w-full`}>
        <Users aria-hidden className="h-4 w-4" /> {PERFIL.todo}
      </button>
    </dialog>
  );
}

/** Asks the browser for permission, once. After that the notices are turned off from the browser. */
function ActivarAvisos() {
  const perfil = usePerfil();
  const [, repintar] = useState(0);
  // «undefined» is the server, where nobody knows yet.
  if (perfil === undefined || permiso() !== "default") return null;
  return (
    <button type="button" onClick={() => void Notification.requestPermission().then(() => repintar((n) => n + 1))} className={`${OPCION} max-md:hidden`}>
      <Bell aria-hidden className="h-4 w-4 shrink-0" />
      Activar avisos
    </button>
  );
}

/** A notice from the browser for each lead that arrives while the panel is open. */
function useAvisos(sinAtender: SinAtender[] | null, mio: Closer | null, abrir: (id: string) => void) {
  const vistos = useRef<Set<string> | null>(null);

  useEffect(() => {
    // A failed read is not an empty list: the next one would announce everybody as new.
    if (!sinAtender) return;
    const antes = vistos.current;
    vistos.current = new Set([...(antes ?? []), ...sinAtender.map((l) => l.id)]);
    if (!antes || permiso() !== "granted") return;
    const recien = sinAtender.filter((l) => !antes.has(l.id) && leToca(l, mio));
    if (recien.length === 0) return;
    const [lead] = recien;
    try {
      const aviso =
        recien.length === 1
          ? new Notification(`Lead nuevo: ${lead.nombre}`, { body: lead.inversion, tag: lead.id })
          : new Notification(`${recien.length} leads nuevos`, { body: recien.map((l) => l.nombre).join(", "), tag: lead.id });
      aviso.onclick = () => {
        window.focus();
        abrir(lead.id);
        aviso.close();
      };
    } catch {
      // Android has the permission but not the notices.
    }
  });
}
