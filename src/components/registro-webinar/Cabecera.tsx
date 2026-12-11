import { FRANJA, MENU } from "./contenido";
import { Monograma } from "./ui";
import { CuentaRegresiva } from "./CuentaRegresiva";

// ① Franja superior + menú: el nombre del evento a la izquierda y el contador a la derecha.
export function Cabecera() {
  return (
    <>
      <div className="bg-acento px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.06em] text-white sm:text-[13px]">
        {FRANJA}
      </div>
      <header className="sticky top-0 z-40 border-b border-linea/60 bg-crema/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 sm:py-3">
          <a href="#" aria-label={`${MENU.arriba} ${MENU.marca}`} className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Monograma className="h-9 w-9 sm:h-11 sm:w-11" />
            <span className="leading-none">
              <span className="block text-[9px] font-semibold uppercase tracking-[0.2em] text-acento sm:text-[10px]">
                {MENU.arriba}
              </span>
              <span className="mt-1 block font-display text-[12px] font-bold uppercase tracking-[0.08em] sm:text-[15px] sm:tracking-[0.1em]">
                {MENU.marca}
              </span>
            </span>
          </a>
          <CuentaRegresiva />
        </nav>
      </header>
    </>
  );
}
