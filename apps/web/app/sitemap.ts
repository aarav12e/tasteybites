import type { BlogPostDTO, ProductDTO } from "@tasteiy/shared";
import type { MetadataRoute } from "next";
import { safeServerFetch } from "@/lib/api";
import { publicEnv } from "@/lib/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = publicEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/shop`, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/blog`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/testimonials`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/policies/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/policies/terms`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/policies/refund`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/policies/shipping`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const [productsRes, blogsRes] = await Promise.all([
    safeServerFetch<ProductDTO[]>("/products?limit=50", [], 300),
    safeServerFetch<BlogPostDTO[]>("/blogs?limit=50", [], 300),
  ]);

  const productRoutes: MetadataRoute.Sitemap = productsRes.data.map((p) => ({
    url: `${baseUrl}/shop/${p.slug}`,
    lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const blogRoutes: MetadataRoute.Sitemap = blogsRes.data.map((b) => ({
    url: `${baseUrl}/blog/${b.slug}`,
    lastModified: b.updatedAt ? new Date(b.updatedAt) : new Date(),
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...productRoutes, ...blogRoutes];
}
