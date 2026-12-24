import { Cabecera } from "./Cabecera";
import { Cierre } from "./Cierre";
import { Encabezado } from "./Encabezado";
import { ModalAplicacion } from "./ModalAplicacion";
import { Pasos } from "./Pasos";
import { Problema } from "./Problema";
import { Roadmap } from "./Roadmap";
import { PAULA_SUBTITULO } from "./contenido";
import { Pie } from "@/components/registro-webinar/Pie";
import { QuienEsPaula } from "@/components/registro-webinar/QuienEsPaula";
import { Testimonios } from "@/components/registro-webinar/Testimonios";
import { Divisor } from "@/components/registro-webinar/ui";

/**
 * The gift page: the personalized 2027 roadmap. Two addresses show it: /aplicar-roadmap (the WhatsApp community: only the
 * roadmap by mail) and /aplicar-roadmap/ig (Instagram: the form also asks the investment and she books her call).
 * Texts: contenido.ts · Questions and scoring: preguntas.ts
 */
export function PaginaRoadmap({ instagram = false }: { instagram?: boolean }) {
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
      <ModalAplicacion instagram={instagram} />
    </>
  );
}
