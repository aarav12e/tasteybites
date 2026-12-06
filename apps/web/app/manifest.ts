import type { MetadataRoute } from "next";
import { publicEnv } from "@/lib/env";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${publicEnv.NEXT_PUBLIC_SITE_NAME} — Handmade Thekua, Pedakiya, Tilkut & Nimki`,
    short_name: publicEnv.NEXT_PUBLIC_SITE_NAME,
    description: "Authentic handmade Thekua, Pedakiya, Tilkut, Lai, Malpua, Pua, Nimki, and Sev.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFF8EC",
    theme_color: "#B51E06",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/web-app-manifest-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/web-app-manifest-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
