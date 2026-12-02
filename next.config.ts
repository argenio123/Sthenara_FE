import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components is off: this is a static brochure site, and with it on
  // `dynamicParams = false` is unavailable, so unknown locations returned 200, not 404.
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
