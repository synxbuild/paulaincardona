import { TESTIMONIOS } from "./contenido";
import { CarruselTestimonios } from "./CarruselTestimonios";
import { Bajada, BordeRasgado, Destellos } from "./ui";

// ⑦ Testimonios: capturas reales en un carrusel de recortes pegados
export function Testimonios() {
  return (
    <section className="relative my-5 bg-cielo grano py-20 md:my-8 md:py-24">
      <BordeRasgado lado="arriba" color="var(--color-cielo)" semilla={17} />
      <BordeRasgado lado="abajo" color="var(--color-cielo)" semilla={41} />
      <Destellos className="right-[6%] top-10 hidden md:block" />

      <div className="aparece px-6 text-center">
        <h2 className="titulo">{TESTIMONIOS.titulo}</h2>
        <Bajada className="mx-auto mt-3 max-w-[38rem] text-balance text-acento">{TESTIMONIOS.subtitulo}</Bajada>
      </div>

      <CarruselTestimonios />
    </section>
  );
}
