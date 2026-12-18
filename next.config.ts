import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The landing page is the picked concept's static page (design/v2/b), served as-is at "/".
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/site/index.html" }], afterFiles: [], fallback: [] };
  },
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
