import { MENU } from "./contenido";

export function Pie() {
  return (
    <footer className="border-t border-tinta/10 px-5 py-10 text-center text-sm text-tinta/60">
      <p className="font-display font-bold tracking-[0.28em] text-tinta">{MENU.marca}</p>
      <p className="mt-2">© 2026 · Todos los derechos reservados</p>
    </footer>
  );
}
