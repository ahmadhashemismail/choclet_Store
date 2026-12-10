import type { NextConfig } from "next";

const nextConfig: NextConfig = {
allowedDevOrigins: ["192.168.0.107", "172.20.*.*"],
  devIndicators: false,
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
};

export default nextConfig;
