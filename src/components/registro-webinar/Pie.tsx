import { BordeRasgado, Constelacion, Destello, Destellos, Monograma } from "./ui";

// Pie: banda oscura con el sello de Paula, una despedida a mano y los derechos
export function Pie() {
  return (
    <footer className="relative mt-12 bg-oscuro grano px-6 pb-10 pt-20 text-center text-crema md:pt-24">
      <BordeRasgado lado="arriba" color="var(--color-oscuro)" semilla={53} />
      <Destellos className="left-[7%] top-14 hidden md:block" />
      <Destello className="titila absolute right-[12%] top-[40%] hidden h-7 w-7 md:block" />
      <Constelacion className="absolute right-[5%] top-10 hidden w-48 text-[#8a8178] md:block" />

      <div className="relative mx-auto flex max-w-[720px] flex-col items-center">
        <Monograma className="h-20 w-20 text-crema md:h-24 md:w-24" />
        <p className="mt-5 font-display text-lg font-semibold tracking-[0.12em] md:text-xl">PAULA INCARDONA</p>
        <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-crema/60">
          Mentora de Manifestación Avanzada · +16.000 alumnas
        </p>

        <p className="mt-8 font-manuscrita text-[2.4rem] leading-none text-crema/90 md:text-5xl">Nos vemos en el directo</p>
        <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-crema/60">✦ Sábado 19 de diciembre · En vivo ✦</p>

        <div className="mt-12 h-px w-full bg-crema/15" />
        <p className="mt-6 text-[12px] text-crema/50">© 2026 Paula Incardona · Todos los derechos reservados</p>
      </div>
    </footer>
  );
}
