import type { Viewport } from "next";
import { Inter } from "next/font/google";

const cuerpo = Inter({ subsets: ["latin"], variable: "--font-cuerpo" });

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

// A work tool, not a landing: its own plain look, and no Meta Pixel.
export default function LayoutEquipo({ children }: LayoutProps<"/equipo">) {
  return <div className={`${cuerpo.variable} bg-slate-50 font-sans text-slate-900`}>{children}</div>;
}
