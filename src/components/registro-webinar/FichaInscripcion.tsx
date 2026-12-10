import { CalendarDays, Clock, Gift, MonitorPlay, Tag, type LucideIcon } from "lucide-react";
import { FICHA } from "./contenido";
import { FormularioRegistro } from "./FormularioRegistro";
import { Manuscrita, Texto } from "./ui";

// ⑪ Ficha de inscripción + formulario
export function FichaInscripcion() {
  return (
    <section id="inscripcion" className="scroll-mt-16 px-6 py-20 md:py-24">
      <div className="mx-auto max-w-[720px] text-center">
        <Manuscrita className="text-5xl">{FICHA.subtitulo}</Manuscrita>
        <h2 className="mb-8 mt-1 font-display text-[2.5rem] font-black leading-none md:text-[4.25rem]">{FICHA.titulo}</h2>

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
            <span className="rounded-full bg-tinta px-3.5 py-2 text-white">{FICHA.pie}</span>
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
