import type { Metadata, Viewport } from "next";
import { MarcoAgenda } from "@/components/agenda/MarcoAgenda";
import "./hipnosis.css";

export const metadata: Metadata = {
  title: "Tu hipnosis · Paula Incardona",
  description: "Tu hipnosis personalizada, de Paula Incardona.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#e0e4de" };

// Same paper and fonts as the roadmap. No Meta Pixel: what happens here is private.
export default function LayoutHipnosis({ children }: LayoutProps<"/hipnosis">) {
  return (
    <MarcoAgenda pixel={false}>
      <div className="hipnosis">{children}</div>
    </MarcoAgenda>
  );
}
