import { PARA_QUIEN } from "./contenido";
import { Seccion, Texto } from "./ui";

// ⑧ Para quién es: dos columnas separadas por una línea
export function ParaQuien() {
  return (
    <Seccion>
      <div className="grid md:grid-cols-2">
        <Columna titulo={PARA_QUIEN.si.titulo} items={PARA_QUIEN.si.items} marca="✓" className="border-b border-tinta md:border-b-0 md:border-r" />
        <Columna titulo={PARA_QUIEN.no.titulo} items={PARA_QUIEN.no.items} marca="✕" />
      </div>
    </Seccion>
  );
}

function Columna({ titulo, items, marca, className = "" }: { titulo: string; items: string[]; marca: string; className?: string }) {
  return (
    <div className={`aparece py-8 md:px-8 ${className}`}>
      <h2 className="mb-5 font-display text-[2.25rem] font-black leading-tight md:text-[2.5rem]">{titulo}</h2>
      <ul className="space-y-3.5">
        {items.map((item, i) => (
          <li key={i} className="text-[17px] leading-relaxed text-[#3a3530]">
            {marca} <Texto>{item}</Texto>
          </li>
        ))}
      </ul>
    </div>
  );
}
