import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SierraTracking } from "@/components/sierra-tracking";
import "./globals.css";

export const metadata: Metadata = {
  title: "Paula Incardona",
  description: "Paula Incardona · Manifestación.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full">
        {children}
        <Analytics />
        <SierraTracking />
      </body>
    </html>
  );
}
