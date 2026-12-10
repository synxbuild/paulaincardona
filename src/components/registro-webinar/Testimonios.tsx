import { TESTIMONIOS } from "./contenido";
import { BordeRasgado, Cinta, Destellos, Hueco, Manuscrita, Texto } from "./ui";

const GIROS = ["-rotate-2", "rotate-[1.5deg]", "-rotate-1"];

// ⑦ Testimonios: recortes pegados, apenas girados
export function Testimonios() {
  return (
    <section className="relative my-5 bg-piedra grano px-6 py-20 md:my-8 md:py-24">
      <BordeRasgado lado="arriba" color="var(--color-piedra)" semilla={17} />
      <BordeRasgado lado="abajo" color="var(--color-piedra)" semilla={41} />
      <Destellos className="right-[6%] top-10 hidden md:block" />
      <div className="mx-auto max-w-6xl">
      <div className="text-center">
        <h2 className="font-display text-[2.5rem] font-black leading-none md:text-[4rem]">{TESTIMONIOS.titulo}</h2>
        <Manuscrita className="mt-1">{TESTIMONIOS.subtitulo}</Manuscrita>
      </div>

      <ul className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6">
        {TESTIMONIOS.items.map((t, i) => (
          <li
            key={i}
            className={`aparece relative bg-papel p-3.5 pb-5 shadow-[0_6px_18px_rgba(42,38,34,0.12)] ${GIROS[i % GIROS.length]}`}
          >
            <Cinta className="left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 rotate-2" />
            <Hueco etiqueta={t.foto} className="aspect-square w-full bg-linea" />
            <p className="mx-1 mb-2 mt-4 leading-[1.55] text-[#3a3530]">
              <Texto>{t.texto}</Texto>
            </p>
            <p className="mx-1 font-manuscrita text-[2.1rem] leading-none">
              <Texto>{t.nombre}</Texto>
            </p>
          </li>
        ))}
      </ul>
      </div>
    </section>
  );
}
