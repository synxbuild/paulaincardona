import { TESTIMONIOS } from "./contenido";
import { CarruselTestimonios } from "./CarruselTestimonios";
import { BordeRasgado, Destellos, Manuscrita } from "./ui";

// ⑦ Testimonios: capturas reales en un carrusel de recortes pegados
export function Testimonios() {
  return (
    <section className="relative my-5 bg-piedra grano py-20 md:my-8 md:py-24">
      <BordeRasgado lado="arriba" color="var(--color-piedra)" semilla={17} />
      <BordeRasgado lado="abajo" color="var(--color-piedra)" semilla={41} />
      <Destellos className="right-[6%] top-10 hidden md:block" />

      <div className="aparece px-6 text-center">
        <h2 className="font-display text-[2.5rem] font-black leading-none md:text-[4rem]">{TESTIMONIOS.titulo}</h2>
        <Manuscrita className="mt-1">{TESTIMONIOS.subtitulo}</Manuscrita>
      </div>

      <CarruselTestimonios />

      <p className="mx-auto mt-6 max-w-[560px] px-6 text-center text-xs leading-relaxed text-gris">
        {TESTIMONIOS.letraChica}
      </p>
    </section>
  );
}
