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
      <p className="font-display text-lg font-semibold tracking-[0.02em]">{MENU.marca}</p>
      <div className="mt-12 flex items-center gap-3">
        <Estrella /> <Antetitulo>{GRACIAS.antetitulo}</Antetitulo> <Estrella />
      </div>
      <h1 className="mt-5 max-w-3xl font-display text-4xl font-black leading-tight md:text-6xl">
        {GRACIAS.titulo}
      </h1>
      <p className="mt-6 max-w-xl text-lg text-gris">
        <Texto>{GRACIAS.texto}</Texto>
      </p>
      {link ? (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-10 inline-flex rounded-[10px] bg-[#1f8f4e] px-8 py-5 text-[15px] font-semibold uppercase tracking-[0.1em] text-white transition hover:-translate-y-0.5"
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
