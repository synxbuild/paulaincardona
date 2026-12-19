import type { Metadata } from "next";
import { Cabecera } from "@/components/aplicar/Cabecera";
import { Cierre } from "@/components/aplicar/Cierre";
import { Encabezado } from "@/components/aplicar/Encabezado";
import { ModalAplicacion } from "@/components/aplicar/ModalAplicacion";
import { Pasos } from "@/components/aplicar/Pasos";
import { Problema } from "@/components/aplicar/Problema";
import { Roadmap } from "@/components/aplicar/Roadmap";
import { PAULA_SUBTITULO } from "@/components/aplicar/contenido";
import { Pie } from "@/components/registro-webinar/Pie";
import { QuienEsPaula } from "@/components/registro-webinar/QuienEsPaula";
import { Testimonios } from "@/components/registro-webinar/Testimonios";
import { Divisor } from "@/components/registro-webinar/ui";

export const metadata: Metadata = {
  title: "Tu roadmap 2027 personalizado · Paula Incardona",
  description: "Contestá unas preguntas y recibí por mail tu roadmap 2027 personalizado, de regalo.",
  robots: { index: false, follow: false },
};

// Gift page: the personalized 2027 roadmap. It does not sell nor filter; the program is at /aplicar.
// Texts: src/components/aplicar/contenido.ts · Questions and scoring: src/components/aplicar/preguntas.ts
export default function AplicarPage() {
  return (
    <>
      <Cabecera />
      <main>
        <Encabezado />
        <Divisor />
        <Problema />
        <Roadmap />
        <Testimonios />
        <Pasos />
        <QuienEsPaula subtitulo={PAULA_SUBTITULO} />
        <Divisor />
        <Cierre />
      </main>
      <Pie despedida="Tu 2027 empieza acá" sello="Tu roadmap 2027, de regalo" />
      <ModalAplicacion />
    </>
  );
}
