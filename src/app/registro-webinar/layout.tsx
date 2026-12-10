import { Caveat, DM_Sans, Playfair_Display } from "next/font/google";

// Fuentes provisorias de la landing: se ajustan cuando lleguen las referencias.
const titulos = Playfair_Display({ subsets: ["latin"], variable: "--font-titulos", weight: ["400", "700", "900"], style: ["normal", "italic"] });
const cuerpo = DM_Sans({ subsets: ["latin"], variable: "--font-cuerpo" });
const mano = Caveat({ subsets: ["latin"], variable: "--font-mano", weight: ["500", "700"] });

export default function LayoutRegistroWebinar({ children }: LayoutProps<"/registro-webinar">) {
  return (
    <div className={`${titulos.variable} ${cuerpo.variable} ${mano.variable} min-h-screen bg-crema font-sans text-tinta`}>
      {children}
    </div>
  );
}
