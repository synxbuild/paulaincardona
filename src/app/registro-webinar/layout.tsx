import { Archivo, Inter, Mrs_Saint_Delafield } from "next/font/google";

// Fuentes de la referencia visual: Archivo (títulos), Inter (texto) y Mrs Saint Delafield (a mano).
const titulos = Archivo({ subsets: ["latin"], variable: "--font-titulos" });
const cuerpo = Inter({ subsets: ["latin"], variable: "--font-cuerpo" });
const mano = Mrs_Saint_Delafield({ subsets: ["latin"], variable: "--font-mano", weight: "400" });

export default function LayoutRegistroWebinar({ children }: LayoutProps<"/registro-webinar">) {
  return (
    <div className={`${titulos.variable} ${cuerpo.variable} ${mano.variable} min-h-screen bg-crema font-sans text-tinta`}>
      {children}
    </div>
  );
}
