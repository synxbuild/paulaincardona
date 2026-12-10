import { Check, X } from "lucide-react";
import { PARA_QUIEN } from "./contenido";
import { Seccion, Texto } from "./ui";

// ⑧ Para quién es
export function ParaQuien() {
  return (
    <Seccion className="bg-papel">
      <div className="grid gap-12 md:grid-cols-2 md:gap-0 md:divide-x md:divide-tinta/20">
        <div className="md:pr-12">
          <h2 className="font-display text-3xl font-black md:text-4xl">{PARA_QUIEN.si.titulo}</h2>
          <ul className="mt-6 space-y-4">
            {PARA_QUIEN.si.items.map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-lg">
                <Check className="mt-1 h-5 w-5 shrink-0 text-green-700" strokeWidth={3} />
                <span>
                  <Texto>{item}</Texto>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="md:pl-12">
          <h2 className="font-display text-3xl font-black text-tinta/70 md:text-4xl">{PARA_QUIEN.no.titulo}</h2>
          <ul className="mt-6 space-y-4">
            {PARA_QUIEN.no.items.map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-lg text-tinta/75">
                <X className="mt-1 h-5 w-5 shrink-0 text-acento" strokeWidth={3} />
                <span>
                  <Texto>{item}</Texto>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Seccion>
  );
}
