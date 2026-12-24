import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // El panel (/equipo) es dinámico: sin esto, cada cambio de pestaña vuelve a leer todos los leads de Supabase. Con
    // esto, una pestaña ya vista se reusa durante 60 s. Lo que hace el propio closer se ve igual al instante (cada
    // acción del panel llama a refresh(), que vacía esta caché); lo de otro closer puede tardar hasta un minuto.
    staleTimes: { dynamic: 60 },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // La landing del webinar vive en src/app/registro-webinar, pero se sirve en la raíz del dominio:
  // masterclass.paulaincardona.com/ y /gracias. Las URLs viejas con /registro-webinar redirigen a las nuevas.
  async redirects() {
    return [
      // El subdominio del equipo abre directo el panel. Va como redirección y no como rewrite para que la ruta
      // siga siendo /equipo: es la de la sesión, y así el panel no cuenta como visita a la landing del registro.
      { source: "/", has: [{ type: "host", value: "panel.paulaincardona.com" }], destination: "/equipo", permanent: false },
      // Links cortos al formulario con su marca, para QR, chat y mails: /ir/webinar/qr-1. Cualquier nombre nuevo
      // funciona sin tocar nada, y en Métricas se ve cuánta gente trajo cada uno.
      // El roadmap de regalo para Instagram (pide la inversión y manda a agendar). Va antes que la regla general, que si
      // no lo mandaría a /aplicar. En Métricas se ve como Instagram, pieza «roadmap-<pieza>».
      { source: "/ir/instagram-roadmap/:pieza([\\w-]+)", destination: "/aplicar-roadmap/ig?utm_source=instagram&utm_content=roadmap-:pieza", permanent: false },
      { source: "/ir/instagram-roadmap", destination: "/aplicar-roadmap/ig?utm_source=instagram&utm_content=roadmap", permanent: false },
      { source: "/ir/:canal([\\w-]+)/:pieza([\\w-]+)", destination: "/aplicar?utm_source=:canal&utm_content=:pieza", permanent: false },
      { source: "/ir/:canal([\\w-]+)", destination: "/aplicar?utm_source=:canal", permanent: false },
      { source: "/registro-webinar", destination: "/", permanent: false },
      { source: "/registro-webinar/gracias", destination: "/gracias", permanent: false },
    ];
  },
  async rewrites() {
    // Links del panel de synx build con el dominio de Paula: el acceso personal al webinar
    // (/vivo/<token>) y el grupo de WhatsApp del lanzamiento (/grupo/<token>).
    const panel = process.env.NEXT_PUBLIC_SIERRA_URL?.replace(/\/+$/, "");
    return [
      { source: "/", destination: "/registro-webinar" },
      { source: "/gracias", destination: "/registro-webinar/gracias" },
      ...(panel
        ? [
            { source: "/vivo/:token", destination: `${panel}/w/:token` },
            { source: "/grupo/:token", destination: `${panel}/g/:token` },
          ]
        : []),
    ];
  },
};

export default nextConfig;
