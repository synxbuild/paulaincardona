import { ENCABEZADO, HORARIOS } from "./contenido";
import { BotonReserva, Estrella, Flecha, Hueco, Texto } from "./ui";
import { CuentaRegresiva } from "./CuentaRegresiva";

// ② Encabezado: lo primero que se ve
export function Encabezado() {
  const ultima = ENCABEZADO.etiquetas.length - 1;
  return (
    <section className="relative overflow-hidden px-6 pb-20 pt-10 md:pt-12">
      {/* Estrellas dibujadas arriba a la izquierda */}
      <Estrella className="absolute left-[8%] top-6 hidden h-14 w-14 lg:block" />
      <Estrella hueca className="absolute left-[14%] top-14 hidden h-7 w-7 lg:block" />

      <div className="relative mx-auto max-w-6xl text-center">
        <ul className="flex flex-wrap justify-center gap-2.5">
          {ENCABEZADO.etiquetas.map((etiqueta, i) => (
            <li
              key={etiqueta}
              className={`rounded-full px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] sm:text-xs ${
                i === ultima ? "bg-tinta text-white" : "border border-tinta"
              }`}
            >
              {etiqueta}
            </li>
          ))}
        </ul>

        <h1 className="mt-6 font-display text-tinta">
          <span className="block text-xl font-semibold tracking-[-0.01em] sm:text-3xl md:text-4xl">
            {ENCABEZADO.nombreArriba}
          </span>
          <span className="mt-1 block text-[2.4rem] font-black leading-[0.95] tracking-[-0.03em] [text-shadow:3px_3px_0_var(--color-sombra)] sm:text-6xl md:text-7xl md:[text-shadow:5px_5px_0_var(--color-sombra)] lg:text-8xl xl:text-[8rem]">
            {ENCABEZADO.nombre}
          </span>
        </h1>

        <div className="mt-5 flex items-center justify-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-gris sm:gap-4 sm:text-[13px] sm:tracking-[0.28em]">
          <span className="hidden h-px w-20 shrink-0 bg-tinta sm:block" />
          <span>✦ {ENCABEZADO.sello} ✦</span>
          <span className="hidden h-px w-20 shrink-0 bg-tinta sm:block" />
        </div>

        <p className="mx-auto mt-6 max-w-4xl font-display text-[1.75rem] font-semibold leading-tight sm:text-4xl md:text-[2.5rem]">
          <Texto>{ENCABEZADO.frase}</Texto>
        </p>
        <p className="mx-auto mt-4 max-w-3xl text-lg leading-relaxed text-gris md:text-xl">
          <Texto>{ENCABEZADO.promesa}</Texto>
        </p>

        {/* Mockup con las anotaciones a mano a los costados */}
        <div className="mt-10 grid grid-cols-2 items-center gap-x-4 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,46rem)_minmax(0,1fr)]">
          <Anotacion lado="izquierda" texto={ENCABEZADO.anotacionIzquierda} />
          <Hueco
            etiqueta={ENCABEZADO.mockup}
            className="order-first col-span-2 aspect-[2/1] w-full rounded-[18px] border-[10px] border-tinta lg:order-none lg:col-span-1"
          />
          <Anotacion lado="derecha" texto={ENCABEZADO.anotacionDerecha} />
        </div>

        <div className="mt-10">
          <BotonReserva />
        </div>

        <div className="mt-8">
          <CuentaRegresiva />
        </div>

        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-gris">{ENCABEZADO.tituloHorarios}</p>
        <ul className="mx-auto mt-3 grid max-w-[760px] grid-cols-3 border-y border-tinta sm:grid-cols-5">
          {HORARIOS.map((h) => (
            <li key={h.pais} className="px-2 py-3.5">
              <span className="block text-[13px] text-gris">{h.pais}</span>
              <span className="font-display text-[22px] font-black">{h.hora}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Anotacion({ lado, texto }: { lado: "izquierda" | "derecha"; texto: string }) {
  const izquierda = lado === "izquierda";
  return (
    <div className={`relative ${izquierda ? "-rotate-[8deg] lg:text-left" : "rotate-[10deg] lg:text-left"}`}>
      <p className="font-manuscrita text-[2rem] leading-[1.1] sm:text-[2.5rem] lg:max-w-[12rem]">{texto}</p>
      {!izquierda && <Flecha className="mx-auto mt-1 hidden h-16 w-28 -rotate-[10deg] lg:block" />}
    </div>
  );
}
