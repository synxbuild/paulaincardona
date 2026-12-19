import { MenuAlScrollear } from "@/components/registro-webinar/MenuAlScrollear";
import { Monograma } from "@/components/registro-webinar/ui";
import { BotonAplicar } from "./BotonAplicar";
import { FRANJA } from "./contenido";

// Burgundy strip + menu. On phones the menu slides in after scrolling and keeps the button at hand.
export function Cabecera() {
  return (
    <>
      <div className="bg-acento px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.06em] text-white sm:text-[13px]">
        {FRANJA}
      </div>
      <MenuAlScrollear>
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 sm:py-3">
          <a href="#" aria-label="Volver arriba" className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Monograma className="h-9 w-9 sm:h-11 sm:w-11" />
            <span className="leading-none">
              <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-acento sm:text-[10px]">
                Un regalo
              </span>
              <span className="mt-1 block font-display text-[12px] font-bold uppercase tracking-[0.08em] sm:text-[15px] sm:tracking-[0.1em]">
                Tu roadmap 2027
              </span>
            </span>
          </a>
          <BotonAplicar chico>Quiero el mío</BotonAplicar>
        </nav>
      </MenuAlScrollear>
    </>
  );
}
