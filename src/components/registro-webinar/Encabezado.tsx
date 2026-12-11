import { ENCABEZADO, EVENTO, HORARIOS, PRUEBA } from "./contenido";
import { Bandera, BotonReserva, Flecha, IconoRed, Texto } from "./ui";
import { TableroVision } from "./TableroVision";

// Countries that share a time go together: «AR CL 18:00».
const FRANJAS = HORARIOS.reduce<{ hora: string; paises: (typeof HORARIOS)[number][] }[]>((grupos, h) => {
  const grupo = grupos.find((g) => g.hora === h.hora);
  if (grupo) grupo.paises.push(h);
  else grupos.push({ hora: h.hora, paises: [h] });
  return grupos;
}, []);

// ② Encabezado. En la compu: texto a la izquierda y el tablero con Paula a la derecha. En el celu: el tablero arriba y el texto abajo.
// Manda la frase (la promesa); el nombre del evento queda en el menú.
export function Encabezado() {
  const [antes, despues] = ENCABEZADO.frase.split("2027");
  return (
    <section className="relative overflow-hidden px-5 pb-14 pt-2 sm:px-6 sm:pt-5 md:pb-20 lg:pt-10">
      <div className="relative mx-auto grid max-w-6xl items-center gap-3 sm:gap-7 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10">
        <TableroVision />

        <div className="min-w-0 lg:order-first">
          {/* El nombre del evento ya está en el menú: acá mandan el titular y la promesa. */}
          <h1 className="text-balance font-display text-[2.15rem] font-black leading-[0.98] tracking-[-0.03em] text-tinta [text-shadow:3px_3px_0_var(--color-sombra)] min-[400px]:text-[2.35rem] sm:text-6xl lg:text-[3.6rem] lg:[text-shadow:4px_4px_0_var(--color-sombra)] xl:text-[4rem]">
            {antes}
            <span className="text-acento">2027</span>
            {despues}
          </h1>

          <p className="mt-2.5 max-w-[36rem] text-[14.5px] leading-normal text-gris sm:mt-4 sm:text-lg sm:leading-relaxed lg:mt-5">
            <Texto>{ENCABEZADO.promesa}</Texto>
          </p>

          <Horarios />

          {/* El botón (siempre en una línea desde sm) y, en la compu, la nota a mano que lo señala, corrida al costado */}
          <div className="mt-3.5 flex items-center gap-2 sm:mt-6">
            <BotonReserva className="w-full shrink-0 sm:w-auto sm:whitespace-nowrap" />
            <div aria-hidden className="hidden shrink-0 -rotate-6 items-center gap-0.5 whitespace-nowrap xl:-mr-10 xl:flex">
              <Flecha className="h-8 w-12 shrink-0 -rotate-12" />
              <span className="font-manuscrita text-[1.7rem] leading-none">{ENCABEZADO.anotacionDerecha}</span>
            </div>
          </div>

          <Prueba />
        </div>
      </div>
    </section>
  );
}

/** Fecha y hora del directo por país, en una franja compacta. */
function Horarios() {
  return (
    <div className="mt-3.5 max-w-[34rem] border-y border-tinta/70 py-2.5 sm:mt-6 sm:py-3.5">
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-gris sm:text-[11px] sm:tracking-[0.18em]">
        {EVENTO.fechasLargas}
        <span className="hidden sm:inline"> · {ENCABEZADO.tituloHorarios}</span>
      </p>
      <ul className="mt-2 flex justify-between gap-x-2 sm:mt-2.5 sm:flex-wrap sm:justify-start sm:gap-x-5 sm:gap-y-2.5">
        {FRANJAS.map((f) => {
          const paises = f.paises.map((p) => p.pais).join(" y ");
          return (
            <li key={f.hora} title={paises} className="flex items-center gap-1 min-[380px]:gap-1.5 sm:gap-2">
              <span className="flex gap-1">
                {f.paises.map((p) => (
                  <Bandera key={p.codigo} pais={p.codigo} />
                ))}
              </span>
              <span className="font-display text-[15.5px] font-black tabular-nums leading-none min-[380px]:text-[17px] sm:text-xl">{f.hora}</span>
              <span className="sr-only">{paises}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Urgencia y respaldo bajo el botón: chico y sobrio, para quien duda y quiere corroborar. En el celu va centrado bajo el botón. */
function Prueba() {
  return (
    <div className="mt-4 flex flex-col items-center gap-2 text-center text-[12px] leading-snug text-gris sm:flex-row sm:items-center sm:text-left sm:gap-4 sm:text-[13px]">
      <p className="inline-flex items-center gap-2">
        <span aria-hidden className="relative flex h-2 w-2 shrink-0">
          <span className="latido absolute inset-0 rounded-full bg-acento" />
          <span className="relative h-2 w-2 rounded-full bg-acento" />
        </span>
        <span>
          {PRUEBA.capacidad} <strong className="font-semibold text-tinta">{PRUEBA.capacidadValor}</strong>
        </span>
      </p>
      <span aria-hidden className="hidden h-3.5 w-px bg-linea sm:block" />
      <p className="inline-flex items-center gap-2">
        <span className="flex items-center gap-1.5">
          {PRUEBA.redes.map((r) => (
            <a
              key={r.red}
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Paula en ${r.nombre}`}
              className="text-tinta/70 transition hover:text-acento"
            >
              <IconoRed red={r.red} className="h-4 w-4" />
            </a>
          ))}
        </span>
        <span>
          <strong className="font-semibold text-tinta">{PRUEBA.seguidores}</strong> {PRUEBA.seguidoresTexto}
        </span>
      </p>
    </div>
  );
}

