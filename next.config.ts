import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dynamic app (admin dashboard + visitor logging); not a static site.
  // Cache Components off → routes using cookies()/params render per request.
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
