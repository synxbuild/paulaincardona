import { TESTIMONIOS } from "./contenido";
import { Hueco, Manuscrita, Seccion, Texto } from "./ui";

const GIROS = ["-rotate-2", "rotate-1", "-rotate-1"];

// ⑦ Testimonios: recortes pegados, apenas girados
export function Testimonios() {
  return (
    <Seccion>
      <div className="text-center">
        <h2 className="font-display text-5xl font-black md:text-7xl">{TESTIMONIOS.titulo}</h2>
        <Manuscrita className="mt-1 -rotate-2">{TESTIMONIOS.subtitulo}</Manuscrita>
      </div>

      <ul className="mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
        {TESTIMONIOS.items.map((t, i) => (
          <li key={i} className={`relative bg-papel p-6 pt-8 shadow-lg ${GIROS[i % GIROS.length]}`}>
            {/* Cinta que "pega" el recorte */}
            <span className="absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-2 bg-dorado/40" />
            <Hueco etiqueta={t.foto} className="h-20 w-20 rounded-full p-1 text-[9px]" />
            <p className="mt-5 leading-relaxed">
              <Texto>{t.texto}</Texto>
            </p>
            <p className="mt-4 font-manuscrita text-2xl text-acento">
              <Texto>{t.nombre}</Texto>
            </p>
          </li>
        ))}
      </ul>
    </Seccion>
  );
}
