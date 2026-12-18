import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "OwoBook",
    short_name: "OwoBook",
    description: "Credit book for market traders, in Pidgin or English.",
    start_url: "/app",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0c0a08",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
