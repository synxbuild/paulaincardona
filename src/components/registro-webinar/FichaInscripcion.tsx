import { FICHA } from "./contenido";
import { FormularioRegistro } from "./FormularioRegistro";
import { Manuscrita, Seccion, Sello, Texto } from "./ui";

// ⑪ Ficha de inscripción + formulario
export function FichaInscripcion() {
  return (
    <Seccion id="inscripcion" className="scroll-mt-16">
      <div className="text-center">
        <Manuscrita className="-rotate-2">{FICHA.subtitulo}</Manuscrita>
        <h2 className="mt-1 font-display text-5xl font-black md:text-6xl">{FICHA.titulo}</h2>
      </div>

      <div className="mt-12 grid overflow-hidden rounded-[2rem] border border-tinta/15 bg-papel shadow-xl lg:grid-cols-2">
        <div className="border-b border-tinta/10 p-8 md:p-10 lg:border-b-0 lg:border-r">
          <dl className="divide-y divide-tinta/10">
            {FICHA.filas.map((f) => (
              <div key={f.dato} className="grid grid-cols-[6rem_1fr] gap-4 py-4">
                <dt className="text-xs font-semibold uppercase tracking-[0.2em] text-tinta/55">{f.dato}</dt>
                <dd className={f.dato === "Precio" ? "font-display text-2xl font-black text-acento" : ""}>
                  <Texto>{f.valor}</Texto>
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-tinta pt-5">
            <span className="text-sm font-bold uppercase tracking-[0.2em]">{FICHA.pie}</span>
            <Sello className="text-acento">{FICHA.sello}</Sello>
          </div>
        </div>
        <div className="p-8 md:p-10">
          <FormularioRegistro />
        </div>
      </div>
    </Seccion>
  );
}
