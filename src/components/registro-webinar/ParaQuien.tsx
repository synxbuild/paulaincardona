import { Check, X } from "lucide-react";
import { PARA_QUIEN } from "./contenido";
import { Seccion, Texto } from "./ui";

// ⑧ Para quién es: dos columnas separadas por una línea
export function ParaQuien() {
  return (
    <Seccion>
      <div className="grid md:grid-cols-2">
        <Columna titulo={PARA_QUIEN.si.titulo} items={PARA_QUIEN.si.items} si className="border-b border-tinta md:border-b-0 md:border-r" />
        <Columna titulo={PARA_QUIEN.no.titulo} items={PARA_QUIEN.no.items} si={false} />
      </div>
    </Seccion>
  );
}

function Columna({ titulo, items, si, className = "" }: { titulo: string; items: string[]; si: boolean; className?: string }) {
  const Icono = si ? Check : X;
  return (
    <div className={`aparece py-8 md:px-8 ${className}`}>
      <h2 className="mb-5 font-display text-[2.25rem] font-black leading-tight md:text-[2.5rem]">{titulo}</h2>
      <ul className="space-y-3.5">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-3 text-[17px] leading-relaxed text-[#3a3530]">
            <span
              aria-label={si ? "Sí" : "No"}
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${si ? "bg-tinta text-crema" : "border border-tinta"}`}
            >
              <Icono className="h-3.5 w-3.5" strokeWidth={2.2} />
            </span>
            <span>
              <Texto>{item}</Texto>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
