import { FRANJA, MENU } from "./contenido";
import { BotonReserva } from "./ui";

// ① Franja superior + menú
export function Cabecera() {
  return (
    <>
      <div className="bg-acento px-4 py-2 text-center text-[11px] font-medium uppercase tracking-[0.18em] text-papel sm:text-xs">
        {FRANJA}
      </div>
      <header className="sticky top-0 z-40 border-b border-tinta/10 bg-crema/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <span className="whitespace-nowrap font-display text-xs font-bold tracking-[0.18em] sm:text-base sm:tracking-[0.28em]">
            {MENU.marca}
          </span>
          <BotonReserva chico>{MENU.boton}</BotonReserva>
        </nav>
      </header>
    </>
  );
}
