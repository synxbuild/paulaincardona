import type { Metadata } from "next";
import { Cabecera } from "@/components/registro-webinar/Cabecera";
import { Encabezado } from "@/components/registro-webinar/Encabezado";
import { TeSuena } from "@/components/registro-webinar/TeSuena";
import { NuevaForma } from "@/components/registro-webinar/NuevaForma";
import { Temario } from "@/components/registro-webinar/Temario";
import { LoQueTeLlevas } from "@/components/registro-webinar/LoQueTeLlevas";
import { Testimonios } from "@/components/registro-webinar/Testimonios";
import { ParaQuien } from "@/components/registro-webinar/ParaQuien";
import { BonoNavidad } from "@/components/registro-webinar/BonoNavidad";
import { QuienEsPaula } from "@/components/registro-webinar/QuienEsPaula";
import { FichaInscripcion } from "@/components/registro-webinar/FichaInscripcion";
import { Pie } from "@/components/registro-webinar/Pie";

export const metadata: Metadata = {
  title: "Entrenamiento gratuito en vivo · Paula Incardona",
  description: "Entrenamiento gratuito en vivo con Paula Incardona, el 18 y 19 de diciembre. Lugares limitados.",
};

// Landing de registro al webinar. Textos: src/components/registro-webinar/contenido.ts
export default function RegistroWebinarPage() {
  return (
    <>
      <Cabecera />
      <main>
        <Encabezado />
        <TeSuena />
        <NuevaForma />
        <Temario />
        <LoQueTeLlevas />
        <Testimonios />
        <ParaQuien />
        <BonoNavidad />
        <QuienEsPaula />
        <FichaInscripcion />
      </main>
      <Pie />
    </>
  );
}
