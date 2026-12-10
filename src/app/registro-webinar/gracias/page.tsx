import type { Metadata } from "next";
import { GRACIAS, MENU } from "@/components/registro-webinar/contenido";
import { Antetitulo, Estrella, Texto } from "@/components/registro-webinar/ui";

export const metadata: Metadata = {
  title: "¡Tu lugar está reservado! · Paula Incardona",
  robots: { index: false, follow: false },
};

// ⑫ Página de gracias, después del registro
export default function GraciasPage() {
  const link = GRACIAS.linkComunidad;
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-5 py-16 text-center">
      <p className="font-display text-sm font-bold tracking-[0.28em]">{MENU.marca}</p>
      <div className="mt-12 flex items-center gap-2 text-acento">
        <Estrella /> <Antetitulo>{GRACIAS.antetitulo}</Antetitulo> <Estrella />
      </div>
      <h1 className="mt-5 max-w-3xl font-display text-4xl font-black leading-tight md:text-6xl">
        {GRACIAS.titulo}
      </h1>
      <p className="mt-6 max-w-xl text-lg text-tinta/80">
        <Texto>{GRACIAS.texto}</Texto>
      </p>
      {link ? (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-10 inline-flex rounded-full bg-[#1f8f4e] px-8 py-4 font-semibold uppercase tracking-wider text-white shadow-[0_6px_0_0_rgba(27,23,20,0.85)] transition hover:-translate-y-0.5"
        >
          {GRACIAS.boton}
        </a>
      ) : (
        <p className="mt-10 rounded-full border-2 border-dashed border-amber-500 bg-amber-200/70 px-6 py-3 text-sm font-semibold">
          [Falta el link de la comunidad de WhatsApp]
        </p>
      )}
    </main>
  );
}
