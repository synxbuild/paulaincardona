import type { Metadata } from "next";
import { DestinoAplicacion } from "@/components/aplicar/DestinoAplicacion";
import { CIERRE_APLICACIONES } from "@/components/aplicar/contenido";
import { ENVIADA } from "@/components/aplicar/venta";
import { Franja } from "@/components/agenda/MarcoAgenda";
import { FOTOS } from "@/components/registro-webinar/fotos";
import { Pie } from "@/components/registro-webinar/Pie";
import { Antetitulo, Destello, Destellos, Estrella, Logo, Manuscrita, Polaroid } from "@/components/registro-webinar/ui";

export const metadata: Metadata = {
  title: "¡Aplicación recibida! · Paula Incardona",
  robots: { index: false, follow: false },
};

// After applying, only for who goes on by WhatsApp: it opens by itself (who books a call goes straight to /agenda).
export default function AplicacionEnviadaPage() {
  return (
    <>
      <Franja>{ENVIADA.franja}</Franja>
      <main className="relative mx-auto flex max-w-[720px] flex-col items-center px-6 pb-6 pt-10 text-center">
        <Destellos className="left-0 top-36 hidden scale-75 sm:block md:-left-16" />
        <Destello className="titila absolute right-2 top-56 hidden h-7 w-7 sm:block md:-right-10" />

        <Logo />

        <Polaroid foto={FOTOS.mar} sizes="160px" className="relative mt-10 w-36 -rotate-3 sm:w-40" cargarYa />

        <div className="mt-8 flex items-center gap-3">
          <Estrella /> <Antetitulo>{ENVIADA.antetitulo}</Antetitulo> <Estrella />
        </div>
        <h1 className="mt-4 text-balance font-display text-[2.2rem] font-black leading-[1.05] tracking-[-0.02em] sm:text-5xl">
          {ENVIADA.titulo}
        </h1>
        <Manuscrita className="mt-2 text-balance text-acento">{ENVIADA.manuscrita}</Manuscrita>
        <DestinoAplicacion />
      </main>
      <Pie despedida="Nos vemos en enero" sello={`Aplicaciones abiertas hasta el ${CIERRE_APLICACIONES}`} />
    </>
  );
}
