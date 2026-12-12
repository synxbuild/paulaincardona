import { Archivo, Cormorant_Garamond, Inter, Mrs_Saint_Delafield, Pinyon_Script } from "next/font/google";
import { SuavizadoScroll } from "@/components/registro-webinar/SuavizadoScroll";
import { MetaPixel } from "@/components/registro-webinar/MetaPixel";
import { RastreoUtm } from "@/components/registro-webinar/RastreoUtm";

// Fuentes de la referencia visual: Archivo (títulos), Inter (texto), Mrs Saint Delafield (a mano)
// y Pinyon Script (las iniciales del logo). Cormorant Garamond itálica para las bajadas largas,
// que con la letra a mano no se leían.
const titulos = Archivo({ subsets: ["latin"], variable: "--font-titulos" });
const cuerpo = Inter({ subsets: ["latin"], variable: "--font-cuerpo" });
const mano = Mrs_Saint_Delafield({ subsets: ["latin"], variable: "--font-mano", weight: "400" });
const firma = Pinyon_Script({ subsets: ["latin"], variable: "--font-pinyon", weight: "400" });
const serif = Cormorant_Garamond({ subsets: ["latin"], variable: "--font-serif", weight: ["500", "600"], style: "italic" });

export default function LayoutRegistroWebinar({ children }: LayoutProps<"/registro-webinar">) {
  return (
    <div className={`${titulos.variable} ${cuerpo.variable} ${mano.variable} ${firma.variable} ${serif.variable} min-h-screen overflow-x-clip bg-crema grano font-sans text-tinta`}>
      <SuavizadoScroll />
      <MetaPixel />
      <RastreoUtm />
      {children}
    </div>
  );
}
