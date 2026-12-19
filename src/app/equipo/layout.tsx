import { MarcoAgenda } from "@/components/agenda/MarcoAgenda";

// Same fonts and paper as the landings, without the Meta Pixel: it is an internal page.
export default function LayoutEquipo({ children }: LayoutProps<"/equipo">) {
  return <MarcoAgenda pixel={false}>{children}</MarcoAgenda>;
}
