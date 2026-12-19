"use client";

import { useEffect } from "react";
import { sierraEvento } from "@/components/sierra-tracking";
import { medir } from "@/lib/medir";
import { AvisoMail } from "./AvisoMail";
import { BotonDestino } from "./BotonDestino";
import { ENVIADA } from "./contenido";
import { useAplicacion } from "./useAplicacion";

const ORIGEN = "aplicacion-enviada";
/** Time to read where the roadmap arrives, and for the pixel Lead to leave: going to WhatsApp cancels it. */
const ESPERA_MS = 4000;

/** The link already opened by itself: coming back to this page does not open WhatsApp again. */
let abierto = "";

/** On /aplicar/enviada: opens WhatsApp by itself with the message ready. The button stays in case it did not open. */
export function DestinoAplicacion() {
  const aplicacion = useAplicacion();
  // Who books a call has no business here (only by opening this page by hand).
  const porWhatsapp = aplicacion?.destino === "whatsapp";
  const link = aplicacion?.link ?? "";
  const abrir = Boolean(aplicacion?.recien && link);
  const lead = aplicacion?.evento;

  useEffect(() => {
    if (!abrir || abierto === link) return;
    const espera = window.setTimeout(() => {
      abierto = link;
      sierraEvento("whatsapp_click", ORIGEN);
      medir({ lead, tipo: "whatsapp", detalle: "aplicacion" });
      window.location.assign(link);
    }, ESPERA_MS);
    return () => window.clearTimeout(espera);
  }, [abrir, link, lead]);

  // While it reads the cookie: similar height, so the page barely moves.
  if (aplicacion === undefined) return <div aria-hidden className="h-80 w-full" />;

  return (
    <div className="flex w-full flex-col items-center">
      <p className="mt-4 max-w-[32rem] text-[17px] leading-relaxed text-texto">{porWhatsapp ? ENVIADA.texto : ENVIADA.sinDatos}</p>
      <AvisoMail className="mt-6" />
      {porWhatsapp && (
        <div className="mt-8 flex w-full justify-center" onClick={() => medir({ lead, tipo: "whatsapp", detalle: "aplicacion" })}>
          <BotonDestino destino="whatsapp" link={link} boton={ENVIADA.boton} bajada={ENVIADA.bajada} origen={ORIGEN} />
        </div>
      )}
    </div>
  );
}
