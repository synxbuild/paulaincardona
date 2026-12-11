import { FRANJA, MENU } from "./contenido";
import { Monograma } from "./ui";
import { CuentaRegresiva } from "./CuentaRegresiva";
import { MenuAlScrollear } from "./MenuAlScrollear";

// ① Franja superior + menú: el nombre del evento a la izquierda y el contador a la derecha.
// En el celu la franja es una sola línea que se desliza sin fin, y el menú aparece recién al scrollear:
// así la primera pantalla queda para el encabezado y el botón.
export function Cabecera() {
  return (
    <>
      {/* Celu: marquesina. Con movimiento reducido (y desde sm) va el texto quieto. */}
      <div className="overflow-hidden bg-acento py-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-white motion-reduce:hidden sm:hidden">
        <div className="desliza flex w-max">
          {[0, 1].map((copia) => (
            <span key={copia} aria-hidden={copia === 1} className="flex shrink-0 items-center whitespace-nowrap">
              {[0, 1].map((i) => (
                <span key={i} className="px-4">
                  {FRANJA} <span className="pl-4">✦</span>
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
      <div className="hidden bg-acento px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.06em] text-white motion-reduce:block sm:block sm:text-[13px]">
        {FRANJA}
      </div>
      <MenuAlScrollear>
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
      </MenuAlScrollear>
    </>
  );
}
