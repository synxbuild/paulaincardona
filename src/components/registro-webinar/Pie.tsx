import { Monograma } from "./ui";

export function Pie() {
  return (
    <footer className="flex flex-col items-center gap-4 px-6 pb-12 pt-8 text-center text-[13px] text-gris">
      <Monograma className="h-14 w-14 text-tinta" />
      <p>© 2026 Paula Incardona · Todos los derechos reservados</p>
    </footer>
  );
}
