import type { Metadata } from "next";
import { PaginaRoadmap } from "@/components/aplicar/PaginaRoadmap";

export const metadata: Metadata = {
  title: "Tu roadmap 2027 personalizado · Paula Incardona",
  description: "Contestá unas preguntas y recibí por mail tu roadmap 2027 personalizado, de regalo.",
  robots: { index: false, follow: false },
};

// Gift page for the WhatsApp community: it does not sell nor filter; the program is at /aplicar.
export default function AplicarRoadmapPage() {
  return <PaginaRoadmap />;
}
