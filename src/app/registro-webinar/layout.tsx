import { Archivo, Inter, Mrs_Saint_Delafield } from "next/font/google";
import { SuavizadoScroll } from "@/components/registro-webinar/SuavizadoScroll";

// Fuentes de la referencia visual: Archivo (títulos), Inter (texto) y Mrs Saint Delafield (a mano).
const titulos = Archivo({ subsets: ["latin"], variable: "--font-titulos" });
const cuerpo = Inter({ subsets: ["latin"], variable: "--font-cuerpo" });
const mano = Mrs_Saint_Delafield({ subsets: ["latin"], variable: "--font-mano", weight: "400" });

export default function LayoutRegistroWebinar({ children }: LayoutProps<"/registro-webinar">) {
  return (
    <div className={`${titulos.variable} ${cuerpo.variable} ${mano.variable} min-h-screen overflow-x-clip bg-crema grano font-sans text-tinta`}>
      <SuavizadoScroll />
      {children}
    </div>
  );
}
