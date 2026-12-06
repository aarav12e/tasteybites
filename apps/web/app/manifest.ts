import type { MetadataRoute } from "next";
import { publicEnv } from "@/lib/env";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${publicEnv.NEXT_PUBLIC_SITE_NAME} — Traditional Indian Snacks`,
    short_name: publicEnv.NEXT_PUBLIC_SITE_NAME,
    description: "Authentic handmade traditional Indian snacks, murukku, chikki, and festive hampers.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFF8EC",
    theme_color: "#E9A21B",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
