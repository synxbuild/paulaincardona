import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { COOKIE_ROADMAP, COOKIE_ROADMAP_EQUIPO, leerToken } from "@/lib/roadmap-token";

const SEIS_MESES = 60 * 60 * 24 * 180;

/**
 * Personal link from the email or WhatsApp: keeps the token in a cookie and goes to /roadmap.
 * This way the token never stays in the address bar, nor in the URLs that analytics and pixels record.
 * The team panel opens it with «?equipo»: that visit is not counted as hers.
 */
export async function GET(peticion: NextRequest, contexto: RouteContext<"/r/[token]">) {
  const { token } = await contexto.params;
  if (leerToken(token)) {
    const jar = await cookies();
    const opciones = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SEIS_MESES,
    } as const;
    jar.set(COOKIE_ROADMAP, token, opciones);
    if (peticion.nextUrl.searchParams.has("equipo")) jar.set(COOKIE_ROADMAP_EQUIPO, "1", opciones);
    else jar.delete(COOKIE_ROADMAP_EQUIPO);
  }
  redirect("/roadmap");
}
