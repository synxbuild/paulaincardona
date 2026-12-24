import type { Metadata } from "next";
import { PaginaRoadmap } from "@/components/aplicar/PaginaRoadmap";

export const metadata: Metadata = {
  title: "Tu roadmap 2027 personalizado · Paula Incardona",
  description: "Contestá unas preguntas y recibí por mail tu roadmap 2027 personalizado, de regalo.",
  robots: { index: false, follow: false },
};

// Instagram's gift: the same page, but the form also asks the investment and sends her to book her call
// (under USD 500 with Fran, 500 or more with Aldana). Linked as /ir/instagram-roadmap/<piece> (next.config.ts).
export default function AplicarRoadmapInstagramPage() {
  return <PaginaRoadmap instagram />;
}
