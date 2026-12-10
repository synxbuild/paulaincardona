import { TESTIMONIOS } from "./contenido";
import { Hueco, Manuscrita, Seccion, Texto } from "./ui";

const GIROS = ["-rotate-2", "rotate-[1.5deg]", "-rotate-1"];

// ⑦ Testimonios: recortes pegados, apenas girados
export function Testimonios() {
  return (
    <Seccion className="bg-piedra">
      <div className="text-center">
        <h2 className="font-display text-[2.5rem] font-black leading-none md:text-[4rem]">{TESTIMONIOS.titulo}</h2>
        <Manuscrita className="mt-1">{TESTIMONIOS.subtitulo}</Manuscrita>
      </div>

      <ul className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6">
        {TESTIMONIOS.items.map((t, i) => (
          <li
            key={i}
            className={`bg-papel p-3.5 pb-5 shadow-[0_6px_18px_rgba(42,38,34,0.12)] ${GIROS[i % GIROS.length]}`}
          >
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
    </Seccion>
  );
}
