import { CalendarDays, Hourglass } from "lucide-react";
import { ENCABEZADO, HORARIOS } from "./contenido";
import { Bandera, BotonReserva, Constelacion, Destello, Destellos, Estrella, Flecha, Foto, Polaroid, SelloCircular, Texto } from "./ui";
import { FOTOS } from "./fotos";
import { CuentaRegresiva } from "./CuentaRegresiva";

// ② Encabezado: lo primero que se ve
export function Encabezado() {
  const ultima = ENCABEZADO.etiquetas.length - 1;
  return (
    <section className="relative overflow-hidden px-6 pb-20 pt-10 md:pt-12">
      {/* Destellos dibujados a los costados del título */}
      <Destellos className="left-[6%] top-10 hidden lg:block" />
      <Destello className="absolute right-[9%] top-28 hidden h-10 w-10 lg:block" />
      <Estrella hueca className="absolute right-[13%] top-44 hidden h-5 w-5 lg:block" />

      <div className="relative mx-auto max-w-6xl text-center">
        <ul className="flex flex-wrap justify-center gap-2 sm:gap-2.5">
          {ENCABEZADO.etiquetas.map((etiqueta, i) => (
            <li
              key={etiqueta.texto}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] sm:gap-2 sm:px-3.5 sm:text-xs sm:tracking-[0.18em] ${
                i === ultima ? "bg-tinta text-white" : "border border-tinta"
              }`}
            >
              <IconoEtiqueta icono={etiqueta.icono} />
              {etiqueta.texto}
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
          <Collage />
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
              <span className="flex items-center justify-center gap-1.5 text-[13px] text-gris">
                <Bandera pais={h.codigo} />
                {h.pais}
              </span>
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

/** Collage del encabezado: Paula en un arco, dos fotos reveladas pegadas con cinta y destellos. */
function Collage() {
  return (
    <div className="relative order-first col-span-2 mx-auto aspect-[1/1] w-full max-w-[46rem] sm:aspect-[16/11] lg:order-none lg:col-span-1">
      {/* Arco con la foto principal y su contorno corrido */}
      <div className="absolute left-1/2 top-[2%] aspect-[3/4] w-[54%] -translate-x-1/2 sm:w-[42%]">
        <div aria-hidden className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-t-full border border-tinta sm:translate-x-4 sm:translate-y-4" />
        <Foto
          foto={FOTOS.retrato}
          sizes="(min-width: 768px) 320px, 54vw"
          posicion="50% 20%"
          cargarYa
          className="h-full w-full rounded-t-full"
        />
      </div>

      <Polaroid
        foto={FOTOS.cafe}
        sizes="(min-width: 768px) 220px, 34vw"
        posicion="50% 15%"
        className="flota absolute bottom-[3%] left-0 w-[34%] -rotate-[7deg] sm:bottom-[4%] sm:left-[2%] sm:w-[28%]"
      />
      <Polaroid
        foto={FOTOS.libros}
        sizes="(min-width: 768px) 210px, 32vw"
        posicion="50% 30%"
        className="flota absolute right-0 top-[6%] w-[32%] rotate-[6deg] [animation-direction:reverse] sm:right-[2%] sm:w-[26%]"
      />

      <SelloCircular
        texto="EN VIVO · 18 Y 19 DE DICIEMBRE · EN VIVO ·"
        className="gira absolute bottom-[2%] right-[6%] w-[24%] sm:right-[10%] sm:w-[17%]"
      />
      <Destellos className="left-[18%] top-0 scale-75 sm:left-[22%] sm:scale-100" />
      <Destello className="titila absolute bottom-[34%] right-[2%] h-6 w-6 sm:h-8 sm:w-8" />
      <Constelacion className="absolute bottom-[30%] left-[1%] hidden w-[22%] text-gris sm:block" />
    </div>
  );
}

function IconoEtiqueta({ icono }: { icono: (typeof ENCABEZADO.etiquetas)[number]["icono"] }) {
  if (icono === "vivo")
    return (
      <span aria-hidden className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full rounded-full bg-red-600 opacity-60 motion-safe:animate-ping" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-red-600" />
      </span>
    );
  const Icono = { calendario: CalendarDays, reloj: Hourglass }[icono];
  return <Icono aria-hidden className="h-3.5 w-3.5" strokeWidth={1.8} />;
}
