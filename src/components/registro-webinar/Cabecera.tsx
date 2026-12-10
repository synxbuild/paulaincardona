import { FRANJA, MENU } from "./contenido";
import { BotonReserva } from "./ui";

// ① Franja superior + menú
export function Cabecera() {
  return (
    <>
      <div className="bg-acento px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.06em] text-white sm:text-[13px]">
        {FRANJA}
      </div>
      <header className="sticky top-0 z-40 bg-crema/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <span className="whitespace-nowrap font-display text-sm font-semibold tracking-[0.02em] sm:text-lg">
            {MENU.marca}
          </span>
          <BotonReserva chico>{MENU.boton}</BotonReserva>
        </nav>
      </header>
    </>
  );
}
