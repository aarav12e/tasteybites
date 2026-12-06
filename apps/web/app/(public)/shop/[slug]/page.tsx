import type { ProductDTO, StoreSettingsDTO } from "@tasteiy/shared";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import { JsonLd } from "@/components/seo/JsonLd";
import { apiFetch, safeServerFetch } from "@/lib/api";
import { publicEnv } from "@/lib/env";

export const revalidate = 300;

async function fetchProduct(slug: string): Promise<ProductDTO | null> {
  try {
    const res = await apiFetch<ProductDTO>(`/products/${slug}`, { revalidate: 300 });
    return res.data;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = await fetchProduct(params.slug);
  if (!product) {
    return { title: "Product Not Found" };
  }
  const title = product.seo?.title || product.name;
  const description = product.seo?.description || product.shortDescription;
  const imageUrl = product.images?.[0]?.url;

  return {
    title,
    description,
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: {
      title,
      description,
      images: imageUrl ? [{ url: imageUrl, alt: product.images[0].alt }] : undefined,
    },
  };
}

export default async function ProductDetailPage({ params }: { params: { slug: string } }) {
  const product = await fetchProduct(params.slug);
  if (!product) {
    notFound();
  }

  const [relatedRes, settingsRes] = await Promise.all([
    safeServerFetch<ProductDTO[]>("/products?limit=4", [], 300),
    safeServerFetch<StoreSettingsDTO | null>("/settings", null, 300),
  ]);

  const related = relatedRes.data.filter((p) => p._id !== product._id).slice(0, 4);
  const price = product.weightOptions?.[0]?.price || product.price;
  const stock = product.weightOptions?.[0]?.stock ?? product.stock;

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    image: product.images.map((i) => i.url),
    brand: { "@type": "Brand", name: publicEnv.NEXT_PUBLIC_SITE_NAME },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price,
      availability:
        stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${publicEnv.NEXT_PUBLIC_SITE_URL}/shop/${product.slug}`,
    },
    aggregateRating:
      product.ratingCount > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: product.ratingAvg,
            reviewCount: product.ratingCount,
          }
        : undefined,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: publicEnv.NEXT_PUBLIC_SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Shop",
        item: `${publicEnv.NEXT_PUBLIC_SITE_URL}/shop`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.name,
        item: `${publicEnv.NEXT_PUBLIC_SITE_URL}/shop/${product.slug}`,
      },
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-16">
      <JsonLd data={productSchema} />
      <JsonLd data={breadcrumbSchema} />

      <div className="text-xs breadcrumbs text-neutral/75">
        <ul>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>
            <Link href="/shop">Shop</Link>
          </li>
          <li className="font-medium text-neutral">{product.name}</li>
        </ul>
      </div>

      <ProductDetailClient product={product} fssai={settingsRes.data?.fssai} />

      {related.length > 0 ? (
        <section className="space-y-6 pt-8 border-t border-base-300">
          <h2 className="font-heading text-2xl font-bold text-neutral">
            Pair It With These Classics
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
