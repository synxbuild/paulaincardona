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

/** Top bar of the panel: the two pages, refresh and leave. */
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
    <header className="flex h-14 shrink-0 items-center gap-1 border-b border-slate-200 bg-white px-2 sm:px-4">
      <nav aria-label="Panel" className="flex gap-1">
        {PAGINAS.map(({ href, nombre, Icono }) => (
          <Link
            key={href}
            href={href}
            aria-current={ruta === href ? "page" : undefined}
            className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 aria-[current=page]:bg-slate-100 aria-[current=page]:text-slate-900 sm:min-h-10"
          >
            <Icono aria-hidden className="h-4 w-4" />
            {nombre}
          </Link>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          onClick={() => actualizar(() => router.refresh())}
          disabled={actualizando}
          aria-label="Actualizar"
          title="Actualizar"
          className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:h-10 sm:w-10"
        >
          <RefreshCw aria-hidden className={`h-4 w-4 ${actualizando ? "motion-safe:animate-spin" : ""}`} />
        </button>
        <form action={salir}>
          <button
            type="submit"
            aria-label="Salir"
            title="Salir"
            className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:h-10 sm:w-10"
          >
            <LogOut aria-hidden className="h-4 w-4" />
          </button>
        </form>
      </div>
    </header>
  );
}
