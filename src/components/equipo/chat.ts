"use client";

import { useSyncExternalStore } from "react";
import { enWhatsAppWeb } from "@/lib/whatsapp";

/** A mouse: the team works from WhatsApp Web there. A phone has the app, which wa.me opens. */
const COMPU = "(hover: hover) and (pointer: fine)";

function escuchar(avisar: () => void) {
  const pantalla = window.matchMedia(COMPU);
  pantalla.addEventListener("change", avisar);
  return () => pantalla.removeEventListener("change", avisar);
}

/** The chat link for this screen: WhatsApp Web on a computer, wa.me on a phone (and on the server). */
export function useLinkChat(link: string | null | undefined): string {
  const compu = useSyncExternalStore(escuchar, () => window.matchMedia(COMPU).matches, () => false);
  if (!link) return "";
  return compu ? enWhatsAppWeb(link) : link;
}
