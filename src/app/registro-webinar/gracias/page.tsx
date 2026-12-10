import type { Metadata } from "next";
import { GRACIAS, MENU } from "@/components/registro-webinar/contenido";
import { Antetitulo, Estrella, Manuscrita } from "@/components/registro-webinar/ui";

export const metadata: Metadata = {
  title: "¡Tu lugar está reservado! · Paula Incardona",
  robots: { index: false, follow: false },
};

// ⑫ Página de gracias, después del registro
export default function GraciasPage() {
  const link = GRACIAS.linkComunidad;
  return (
    <>
      <div className="bg-acento px-4 py-2.5 text-center text-[11px] font-semibold uppercase tracking-[0.06em] text-white sm:text-[13px]">
        {GRACIAS.antetitulo}
      </div>
      <main className="mx-auto flex max-w-[720px] flex-col items-center px-6 pb-16 pt-10 text-center">
        <p className="font-display text-lg font-semibold tracking-[0.02em]">{MENU.marca}</p>

        <div className="mt-10 flex items-center gap-3">
          <Estrella /> <Antetitulo>No cierres esta página</Antetitulo> <Estrella />
        </div>
        <h1 className="mt-4 font-display text-[2.4rem] font-black leading-[1.02] md:text-6xl">{GRACIAS.titulo}</h1>
        <Manuscrita className="mt-3">{GRACIAS.texto}</Manuscrita>

        {link ? (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex w-full items-center justify-center rounded-[10px] bg-[#1f8f4e] px-8 py-5 text-[15px] font-semibold uppercase tracking-[0.1em] text-white transition hover:-translate-y-0.5 hover:brightness-110 sm:w-auto"
          >
            {GRACIAS.boton}
          </a>
        ) : (
          <p className="mt-8 rounded-[10px] border-2 border-dashed border-amber-500 bg-amber-200/70 px-6 py-4 text-sm font-semibold">
            [Falta el link del grupo de WhatsApp]
          </p>
        )}

        <ol className="mt-12 w-full rounded-[18px] border border-tinta bg-papel p-6 text-left md:p-8">
          {GRACIAS.pasos.map((paso, i) => (
            <li key={paso.titulo} className="flex gap-4 border-b border-linea py-4 first:pt-0 last:border-b-0 last:pb-0">
              <span className="font-display text-3xl font-black leading-none">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <p className="font-display text-lg font-semibold">{paso.titulo}</p>
                <p className="mt-1 leading-relaxed text-[#3a3530]">{paso.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}
