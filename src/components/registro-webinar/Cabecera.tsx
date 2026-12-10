import { FRANJA, MENU } from "./contenido";
import { BotonReserva, Logo } from "./ui";

// ① Franja superior + menú
export function Cabecera() {
  return (
    <>
      <div className="bg-acento px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.06em] text-white sm:text-[13px]">
        {FRANJA}
      </div>
      <header className="sticky top-0 z-40 bg-crema/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <a href="#" aria-label={MENU.marca} className="shrink-0">
            <Logo />
          </a>
          <BotonReserva chico>{MENU.boton}</BotonReserva>
        </nav>
      </header>
    </>
  );
}
