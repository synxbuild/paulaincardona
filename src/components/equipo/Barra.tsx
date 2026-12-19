"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { BarChart3, LogOut, RefreshCw, Users } from "lucide-react";
import { salir } from "@/app/equipo/acciones";

const PAGINAS = [
  { href: "/equipo", nombre: "Leads", Icono: Users },
  { href: "/equipo/metricas", nombre: "Métricas", Icono: BarChart3 },
] as const;

/** New leads show up by themselves while the panel is on screen. */
const CADA_MS = 45_000;

/** One row of the menu: icon and name. */
const OPCION =
  "flex min-h-11 items-center gap-3 rounded-lg px-3.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 md:min-h-10 md:w-full";

/** The panel's menu: on the left, with «Cerrar sesión» at the bottom. On the phone, a bar on top. */
export function Barra() {
  const ruta = usePathname();
  const router = useRouter();
  const [actualizando, actualizar] = useTransition();

  useEffect(() => {
    const traer = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const reloj = window.setInterval(traer, CADA_MS);
    document.addEventListener("visibilitychange", traer);
    return () => {
      window.clearInterval(reloj);
      document.removeEventListener("visibilitychange", traer);
    };
  }, [router]);

  return (
    <header className="relative flex h-14 shrink-0 items-center border-b border-slate-200 bg-white px-2 md:h-full md:w-52 md:flex-col md:items-stretch md:overflow-y-auto md:border-b-0 md:border-r md:p-3">
      <div className="hidden px-3.5 pb-6 pt-2 md:block">
        <p className="text-sm font-semibold text-slate-900">Paula Incardona</p>
        <p className="text-xs text-slate-600">Panel del equipo</p>
      </div>
      <nav aria-label="Panel" className="flex gap-1 md:flex-col">
        {PAGINAS.map(({ href, nombre, Icono }) => (
          <Link
            key={href}
            href={href}
            aria-current={ruta === href ? "page" : undefined}
            className={`${OPCION} aria-[current=page]:bg-slate-100 aria-[current=page]:text-slate-900`}
          >
            <Icono aria-hidden className="h-4 w-4 shrink-0" />
            {nombre}
          </Link>
        ))}
      </nav>
      <div className="ml-auto flex gap-1 md:ml-0 md:mt-auto md:flex-col md:border-t md:border-slate-200 md:pt-3">
        <button type="button" onClick={() => actualizar(() => router.refresh())} disabled={actualizando} className={OPCION}>
          <RefreshCw aria-hidden className={`h-4 w-4 shrink-0 ${actualizando ? "motion-safe:animate-spin" : ""}`} />
          <span className="sr-only md:not-sr-only">Actualizar</span>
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
