import { CalendarDays, Clock, Gift, MonitorPlay, Tag, type LucideIcon } from "lucide-react";
import { Plane } from "lucide-react";
import { ENCABEZADO, EVENTO, FICHA, HORARIOS } from "./contenido";
import { FormularioRegistro } from "./FormularioRegistro";
import { Constelacion, Destello, Destellos, Flecha, Manuscrita, Polaroid, Texto } from "./ui";
import { FOTOS } from "./fotos";

// ⑪ Ficha de inscripción + formulario
export function FichaInscripcion() {
  return (
    <section id="inscripcion" className="relative scroll-mt-16 overflow-hidden px-6 py-20 md:py-24">
      <Costados />
      <div className="relative mx-auto max-w-[720px] text-center">
        <Manuscrita className="text-5xl text-acento">{FICHA.subtitulo}</Manuscrita>
        <h2 className="titulo mb-8 mt-1">{FICHA.titulo}</h2>

        <div className="aparece rounded-[18px] border border-tinta bg-papel p-6 text-left md:p-8">
          <dl>
            {FICHA.filas.map((f) => (
              <div key={f.dato} className="flex flex-wrap gap-x-6 gap-y-1.5 border-b border-linea py-3.5">
                <dt className="flex w-[120px] shrink-0 items-center gap-2 pt-[3px] text-xs font-semibold uppercase tracking-[0.18em] text-gris">
                  <IconoDato dato={f.dato} />
                  {f.dato}
                </dt>
                <dd className={`min-w-0 flex-1 basis-[260px] leading-normal ${f.dato === "Precio" ? "font-semibold" : ""}`}>
                  <Texto>{f.valor}</Texto>
                </dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-4.5 text-xs font-semibold uppercase tracking-[0.2em]">
            <span className="rounded-full bg-acento px-3.5 py-2 text-white">{FICHA.pie}</span>
            <span className="text-gris">✦ {FICHA.sello} ✦</span>
          </div>
          <div className="mt-6">
            <FormularioRegistro />
          </div>
        </div>
      </div>
    </section>
  );
}

const ICONOS_FICHA: Record<string, LucideIcon> = {
  Fecha: CalendarDays,
  Horario: Clock,
  Formato: MonitorPlay,
  Incluye: Gift,
  Precio: Tag,
};

function IconoDato({ dato }: { dato: string }) {
  const Icono = ICONOS_FICHA[dato];
  return Icono ? <Icono aria-hidden className="h-3.5 w-3.5 text-tinta" strokeWidth={1.8} /> : null;
}

/** Only on wide screens: Paula on one side, the ticket for the live session on the other, so the form is not alone. */
function Costados() {
  const argentina = HORARIOS.find((h) => h.codigo === "ar")?.hora;
  const [dia, , mes] = EVENTO.fechas.split(" ");
  // The form is 720px wide and centered: everything here hangs just outside its edges (360px from the center).
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden xl:block">
      <div className="absolute right-[calc(50%+360px+2.5rem)] top-[28%] w-52">
        <Polaroid foto={FOTOS.libros} sizes="208px" posicion="50% 25%" className="flota -rotate-[7deg]" />
        <Destellos className="-right-8 -top-8 scale-75" />
      </div>
      <Constelacion animada className="absolute bottom-[14%] right-[calc(50%+360px+3rem)] w-40 text-acero" />

      <div className="absolute left-[calc(50%+360px+2.5rem)] top-[32%] w-52 rotate-[6deg]">
        <div className="flex overflow-hidden rounded-xl bg-papel shadow-[0_12px_28px_rgba(28,36,48,0.18)] ring-1 ring-linea">
          <span className="w-2.5 shrink-0 bg-acento" />
          <div className="flex-1 px-3.5 py-3">
            <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-gris">Entrada · En vivo</p>
            <p className="mt-1 flex items-end gap-2 font-display text-[2.4rem] font-black leading-none text-tinta">
              {dia}
              <span className="pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-acento">{mes}</span>
            </p>
            <p className="mt-1.5 flex items-center gap-1.5 text-[9px] uppercase tracking-[0.16em] text-gris">
              <Plane className="h-3 w-3 text-acento" strokeWidth={2} />
              {argentina} AR · Asiento reservado
            </p>
          </div>
          {/* troquel */}
          <span className="flex w-8 shrink-0 items-center justify-center border-l-2 border-dashed border-linea">
            <span className="rotate-90 whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.2em] text-acero">Nº 2027</span>
          </span>
        </div>
        <div className="mt-7 flex -rotate-[8deg] items-center gap-1">
          <Flecha className="h-8 w-12 shrink-0 -scale-x-100" />
          <span className="font-manuscrita text-[1.6rem] leading-none text-tinta">{ENCABEZADO.anotacionDerecha}</span>
        </div>
      </div>
      <Destello className="titila absolute bottom-[20%] left-[calc(50%+360px+5rem)] h-7 w-7" />
    </div>
  );
}
