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
  // Por ahora la única landing es la del webinar: la raíz lleva ahí.
  async redirects() {
    return [{ source: "/", destination: "/registro-webinar", permanent: false }];
  },
};

export default nextConfig;
