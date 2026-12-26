import Link from "next/link";

const PESTANAS = [
  ["pedidos", "Pedidos", "/equipo/roadmaps"],
  ["metricas", "Métricas", "/equipo/roadmaps/metricas"],
] as const;

/** The two sub-sections of Roadmaps. */
export function PestanasRoadmap({ activa }: { activa: (typeof PESTANAS)[number][0] }) {
  return (
    <nav aria-label="Secciones de Roadmaps" className="grid grid-cols-2 gap-1 rounded-lg bg-slate-200/70 p-1 sm:w-72">
      {PESTANAS.map(([id, nombre, href]) => (
        <Link
          key={id}
          href={href}
          aria-current={activa === id ? "page" : undefined}
          className="flex min-h-11 items-center justify-center rounded-md px-4 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 aria-[current=page]:bg-white aria-[current=page]:text-slate-900 aria-[current=page]:shadow-sm sm:min-h-9"
        >
          {nombre}
        </Link>
      ))}
    </nav>
  );
}
