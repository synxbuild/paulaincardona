import { TESTIMONIOS } from "./contenido";
import { CarruselTestimonios } from "./CarruselTestimonios";
import { BordeRasgado, Destellos, Manuscrita } from "./ui";

// ⑦ Testimonios: capturas reales en un carrusel de recortes pegados
export function Testimonios() {
  return (
    <section className="relative my-5 bg-linea grano py-20 md:my-8 md:py-24">
      <BordeRasgado lado="arriba" color="var(--color-linea)" semilla={17} />
      <BordeRasgado lado="abajo" color="var(--color-linea)" semilla={41} />
      <Destellos className="right-[6%] top-10 hidden md:block" />

      <div className="aparece px-6 text-center">
        <h2 className="titulo">{TESTIMONIOS.titulo}</h2>
        <Manuscrita className="mt-1 text-acento">{TESTIMONIOS.subtitulo}</Manuscrita>
      </div>

      <CarruselTestimonios />
    </section>
  );
}
