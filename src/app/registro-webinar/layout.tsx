import { Archivo, Inter, Mrs_Saint_Delafield, Pinyon_Script } from "next/font/google";
import { SuavizadoScroll } from "@/components/registro-webinar/SuavizadoScroll";

// Fuentes de la referencia visual: Archivo (títulos), Inter (texto), Mrs Saint Delafield (a mano)
// y Pinyon Script (las iniciales del logo).
const titulos = Archivo({ subsets: ["latin"], variable: "--font-titulos" });
const cuerpo = Inter({ subsets: ["latin"], variable: "--font-cuerpo" });
const mano = Mrs_Saint_Delafield({ subsets: ["latin"], variable: "--font-mano", weight: "400" });
const firma = Pinyon_Script({ subsets: ["latin"], variable: "--font-pinyon", weight: "400" });

export default function LayoutRegistroWebinar({ children }: LayoutProps<"/registro-webinar">) {
  return (
    <div className={`${titulos.variable} ${cuerpo.variable} ${mano.variable} ${firma.variable} min-h-screen overflow-x-clip bg-crema grano font-sans text-tinta`}>
      <SuavizadoScroll />
      {children}
    </div>
  );
}
