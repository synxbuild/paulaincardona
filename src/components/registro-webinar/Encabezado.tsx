import { ENCABEZADO, HORARIOS } from "./contenido";
import { BotonReserva, Estrella, Flecha, Hueco, Sello, Texto } from "./ui";
import { CuentaRegresiva } from "./CuentaRegresiva";

// ② Encabezado: lo primero que se ve
export function Encabezado() {
  return (
    <section className="relative overflow-hidden px-5 pb-20 pt-10 md:pt-14">
      <div className="mx-auto max-w-6xl text-center">
        <ul className="flex flex-wrap justify-center gap-2">
          {ENCABEZADO.etiquetas.map((etiqueta, i) => (
            <li
              key={etiqueta}
              className="flex items-center gap-2 rounded-full border border-tinta/20 bg-papel px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.15em] sm:text-xs"
            >
              {i === 0 && <span className="h-2 w-2 animate-pulse rounded-full bg-acento" />}
              {etiqueta}
            </li>
          ))}
        </ul>

        <h1 className="mt-8 font-display text-6xl font-black leading-[0.9] text-tinta [text-shadow:5px_5px_0_rgba(158,43,37,0.25)] sm:text-8xl md:text-9xl">
          <Texto>{ENCABEZADO.nombre}</Texto>
        </h1>

        <Sello className="mt-6 text-acento">{ENCABEZADO.sello}</Sello>

        <p className="mx-auto mt-6 max-w-3xl font-display text-2xl italic leading-tight md:text-4xl">
          <Texto>{ENCABEZADO.frase}</Texto>
        </p>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-tinta/80 md:text-lg">
          <Texto>{ENCABEZADO.promesa}</Texto>
        </p>

        {/* Mockup con las anotaciones a mano a los costados */}
        <div className="mt-12 grid items-center gap-6 md:grid-cols-[1fr_minmax(0,26rem)_1fr]">
          <Anotacion lado="izquierda" texto={ENCABEZADO.anotacionIzquierda} />
          <Hueco
            etiqueta={ENCABEZADO.mockup}
            className="order-first aspect-[4/3] w-full rounded-2xl md:order-none"
          />
          <Anotacion lado="derecha" texto={ENCABEZADO.anotacionDerecha} />
        </div>

        <div className="mt-12">
          <BotonReserva />
        </div>

        <div className="mt-10">
          <CuentaRegresiva />
        </div>

        <div className="mx-auto mt-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-tinta/60">
            {ENCABEZADO.tituloHorarios}
          </p>
          <ul className="mt-3 grid grid-cols-3 overflow-hidden rounded-2xl border border-tinta/15 bg-papel sm:grid-cols-5">
            {HORARIOS.map((h) => (
              <li key={h.pais} className="border-tinta/10 px-2 py-3 odd:bg-crema/60 sm:border-l sm:first:border-l-0">
                <span className="block text-[11px] uppercase tracking-wider text-tinta/60">{h.pais}</span>
                <span className="font-display text-xl font-bold">{h.hora}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Anotacion({ lado, texto }: { lado: "izquierda" | "derecha"; texto: string }) {
  const izquierda = lado === "izquierda";
  return (
    <div
      className={`relative flex items-center justify-center gap-2 text-acento ${
        izquierda ? "-rotate-6 md:justify-end" : "rotate-3 md:flex-row-reverse md:justify-start"
      }`}
    >
      <Estrella className="absolute -top-4 left-6 h-4 w-4 text-dorado" />
      <p className="font-manuscrita text-2xl leading-tight md:max-w-[11rem] md:text-3xl">{texto}</p>
      <Flecha className={`hidden h-10 w-20 md:block ${izquierda ? "" : "-scale-x-100"}`} />
      <Estrella className="absolute -bottom-3 right-8 h-3 w-3 text-dorado" />
    </div>
  );
}
