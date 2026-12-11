import { FRANJA, MENU } from "./contenido";
import { BotonReserva, Logo } from "./ui";
import { CuentaRegresiva } from "./CuentaRegresiva";

// ① Franja superior + menú
export function Cabecera() {
  return (
    <>
      <div className="bg-acento px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.06em] text-white sm:text-[13px]">
        {FRANJA}
      </div>
      <header className="sticky top-0 z-40 bg-crema/90 backdrop-blur">
        {/* Countdown lives here instead of the hero. On phones there is no room for the button too, so it shows from md up. */}
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">
          <a href="#" aria-label={MENU.marca} className="shrink-0">
            <Logo />
          </a>
          <div className="flex items-center gap-4 lg:gap-6">
            <CuentaRegresiva compacta />
            {/* Wrapper hides it: "hidden" on the button itself loses to its own "inline-flex". */}
            <div className="hidden md:block">
              <BotonReserva chico>{MENU.boton}</BotonReserva>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}
