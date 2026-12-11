import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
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
      { source: "/registro-webinar", destination: "/", permanent: false },
      { source: "/registro-webinar/gracias", destination: "/gracias", permanent: false },
    ];
  },
  async rewrites() {
    return [
      { source: "/", destination: "/registro-webinar" },
      { source: "/gracias", destination: "/registro-webinar/gracias" },
    ];
  },
};

export default nextConfig;
