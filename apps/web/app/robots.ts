import type { MetadataRoute } from "next";
import { publicEnv } from "@/lib/env";
import { getServerEnv } from "@/lib/server-env";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const { ADMIN_PATH } = getServerEnv();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          `/${ADMIN_PATH}`,
          `/${ADMIN_PATH}/`,
          "/admin",
          "/dashboard",
          "/cart",
          "/checkout",
          "/order",
          "/api",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
