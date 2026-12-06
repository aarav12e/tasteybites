import type {
  BlogPostDTO,
  CategoryDTO,
  ProductDTO,
  StoreSettingsDTO,
  TestimonialDTO,
} from "@tasteiy/shared";
import {
  Award,
  ChefHat,
  Gift,
  HeartHandshake,
  Leaf,
  Lock,
  Sparkles,
  Truck,
} from "lucide-react";
import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { BlogCard } from "@/components/blog/BlogCard";
import { HeroShowcase } from "@/components/landing/HeroShowcase";
import { BlogCardSkeleton } from "@/components/skeletons/BlogCardSkeleton";
import { ProductCardSkeleton } from "@/components/skeletons/ProductCardSkeleton";
import { JsonLd } from "@/components/ui/JsonLd";
import { safeServerFetch } from "@/lib/api";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary";
import { publicEnv } from "@/lib/env";

const BestSellersCarousel = dynamic(
  () => import("@/components/landing/BestSellersCarousel").then((m) => m.BestSellersCarousel),
  {
    loading: () => (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <ProductCardSkeleton />
        <ProductCardSkeleton />
        <ProductCardSkeleton />
        <ProductCardSkeleton />
      </div>
    ),
  }
);

const TestimonialsCarousel = dynamic(
  () => import("@/components/landing/TestimonialsCarousel").then((m) => m.TestimonialsCarousel),
  {
    loading: () => <div className="skeleton h-48 w-full rounded-box" />,
  }
);

const NewsletterSection = dynamic(
  () => import("@/components/landing/NewsletterSection").then((m) => m.NewsletterSection),
  {
    loading: () => <div className="skeleton h-44 w-full rounded-box" />,
  }
);

const FaqSection = dynamic(
  () => import("@/components/landing/FaqSection").then((m) => m.FaqSection),
  {
    loading: () => <div className="skeleton h-64 w-full rounded-box" />,
  }
);

export const revalidate = 300;

export const metadata: Metadata = {
  title: `${publicEnv.NEXT_PUBLIC_SITE_NAME} — Handmade Traditional Indian Snacks & Sweets`,
  description:
    "Order authentic handmade Kai Murukku, Karupatti Sesame Chikki, Madras Mixture & A2 Ghee sweets crafted with cold-pressed oils and zero preservatives.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [categoriesRes, productsRes, blogsRes, testimonialsRes, settingsRes] = await Promise.all([
    safeServerFetch<CategoryDTO[]>("/categories", [], 300),
    safeServerFetch<ProductDTO[]>("/products?featured=true&limit=8", [], 300),
    safeServerFetch<BlogPostDTO[]>("/blogs?limit=3", [], 300),
    safeServerFetch<{ items: TestimonialDTO[]; summary: { avgRating: number; reviewCount: number } }>(
      "/testimonials?featured=true&limit=6",
      { items: [], summary: { avgRating: 4.9, reviewCount: 0 } },
      300
    ),
    safeServerFetch<StoreSettingsDTO | null>("/settings", null, 300),
  ]);

  const categories = categoriesRes.data;
  const products = productsRes.data;
  const blogs = blogsRes.data;
  const testimonials = testimonialsRes.data.items;
  const settings = settingsRes.data;

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: publicEnv.NEXT_PUBLIC_SITE_NAME,
    url: publicEnv.NEXT_PUBLIC_SITE_URL,
    description:
      "Traditional handmade Indian snacks and sweets e-commerce storefront crafted without preservatives.",
    contactPoint: {
      "@type": "ContactPoint",
      email: settings?.supportEmail || "namaste@tasteiy.com",
      telephone: settings?.supportPhone || "+91 98765 43210",
      contactType: "customer service",
    },
  };

  return (
    <>
      <JsonLd data={orgSchema} />

      {/* 3. Hero */}
      <HeroShowcase products={products} />

      {/* 4. Trust strip */}
      <section aria-label="Our Quality Promises" className="bg-base-200 border-b border-base-300">
        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 text-center">
          {[
            { icon: Award, label: "100% Traditional" },
            { icon: Leaf, label: "No Preservatives" },
            { icon: ChefHat, label: "Handmade in Small Batches" },
            { icon: Lock, label: "Secure Razorpay Payments" },
            { icon: Truck, label: "Pan-India Delivery" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex flex-col items-center gap-1.5 text-neutral">
              <Icon className="w-5 h-5 text-secondary" />
              <span className="text-xs sm:text-sm font-medium">{label}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 space-y-20 py-14">
        {/* 5. Shop by category */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-accent text-2xl text-secondary">Curated Shelves</p>
              <h2 className="font-heading text-3xl font-bold text-neutral">Shop by Category</h2>
            </div>
            <Link href="/shop" className="btn btn-outline btn-sm border-neutral text-neutral">
              View All Snacks
            </Link>
          </div>

          {categories.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  href={`/shop?category=${cat.slug}`}
                  className="card bg-base-200 border border-base-300 hover:border-secondary transition-all overflow-hidden group"
                >
                  <div className="relative h-44 bg-base-300 overflow-hidden">
                    {cat.image?.url ? (
                      <Image
                        src={optimizeCloudinaryUrl(cat.image.url, 500)}
                        alt={cat.image.alt || cat.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 25vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : null}
                  </div>
                  <div className="p-4">
                    <h3 className="font-heading text-lg font-bold text-neutral">{cat.name}</h3>
                    {cat.description ? (
                      <p className="text-xs text-neutral/75 line-clamp-2 mt-1">{cat.description}</p>
                    ) : null}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="bg-base-200 border border-base-300 rounded-box p-8 text-center">
              <p className="text-neutral/75">
                Explore crisp savouries, palm jaggery sweets, spiced mixtures, and festive hampers
                in our shop.
              </p>
              <Link href="/shop" className="btn btn-primary btn-sm mt-3">
                Explore Shop
              </Link>
            </div>
          )}
        </section>

        {/* 6. Best sellers / New arrivals */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-accent text-2xl text-secondary">Customer Favourites</p>
              <h2 className="font-heading text-3xl font-bold text-neutral">
                Best Sellers &amp; New Arrivals
              </h2>
            </div>
            <Link href="/shop?sort=popular" className="text-sm font-semibold text-secondary hover:underline">
              Explore all →
            </Link>
          </div>
          <BestSellersCarousel products={products} />
        </section>

        {/* 7. Our story / Why Tasteiy */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-base-200 border border-base-300 rounded-box p-6 sm:p-10">
          <div className="lg:col-span-6 relative aspect-[4/3] rounded-box overflow-hidden bg-base-300">
            <Image
              src={optimizeCloudinaryUrl(
                "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
                800
              )}
              alt="Traditional Indian heritage snack preparation in brass cookware"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="lg:col-span-6 space-y-4">
            <p className="font-accent text-2xl text-secondary">Our Story</p>
            <h2 className="font-heading text-3xl font-bold text-neutral">
              Why Families Trust Tasteiy&apos;s Heritage Kitchen
            </h2>
            <p className="text-neutral/85 leading-relaxed">
              Every jar of Tasteiy begins with single-origin heirloom rice, stone-ground lentils,
              and cold-pressed groundnut oil — never refined palm oil or synthetic stabilizers. Our
              home cooks craft each batch to order so what reaches your table tastes genuinely
              homemade.
            </p>
            <ul className="space-y-2 text-sm text-neutral">
              <li className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-secondary" /> Fresh oil for every batch — never
                reused
              </li>
              <li className="flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-accent" /> Direct sourcing from Tamil Nadu
                &amp; Karnataka farmers
              </li>
            </ul>
            <div className="pt-2">
              <Link href="/about" className="btn btn-primary">
                Read Our Full Story
              </Link>
            </div>
          </div>
        </section>

        {/* 8. How it's made (4 steps) */}
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="font-accent text-2xl text-secondary">From Grain to Dabba</p>
            <h2 className="font-heading text-3xl font-bold text-neutral">How It&apos;s Made</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                step: "01",
                title: "Sun-Dried & Stone-Ground",
                desc: "Heirloom rice, urad dal, and whole spices are washed, sun-dried, and milled fresh.",
              },
              {
                step: "02",
                title: "Hand-Shaped in Small Batches",
                desc: "Artisan cooks twist every murukku and roast jaggery syrups by hand for true texture.",
              },
              {
                step: "03",
                title: "Cold-Pressed Oil & A2 Ghee",
                desc: "Cooked slowly in wood-pressed groundnut oil or pure bilona ghee — zero palm oil.",
              },
              {
                step: "04",
                title: "Airtight & Dispatched Fresh",
                desc: "Cooled naturally and sealed in food-safe packaging within hours of cooking.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-base-200 border border-base-300 rounded-box p-6 space-y-2"
              >
                <span className="font-accent text-3xl text-secondary font-bold">{item.step}</span>
                <h3 className="font-heading text-lg font-bold text-neutral">{item.title}</h3>
                <p className="text-sm text-neutral/80">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 9. Offers banner */}
        <section className="bg-secondary text-secondary-content rounded-box p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-wider bg-black/15 px-3 py-1 rounded-full">
              <Gift className="w-4 h-4" /> Festive &amp; First-Order Offer
            </div>
            <h2 className="font-heading text-3xl font-bold">
              Enjoy 10% OFF on Orders Above ₹499
            </h2>
            <p className="text-secondary-content/90 text-sm">
              Apply code <strong className="bg-primary text-primary-content px-2 py-0.5 rounded">HERITAGE10</strong> at
              checkout, plus free delivery above ₹{settings?.freeShippingAbove ?? 799}.
            </p>
          </div>
          <Link href="/shop" className="btn btn-primary btn-lg shrink-0">
            Claim Offer &amp; Shop
          </Link>
        </section>

        {/* 10. Testimonials */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-accent text-2xl text-secondary">Words from Our Tables</p>
              <h2 className="font-heading text-3xl font-bold text-neutral">
                Customer Reviews &amp; Ideas
              </h2>
            </div>
            <Link href="/testimonials" className="btn btn-primary btn-sm">
              Share Your Thoughts
            </Link>
          </div>
          <TestimonialsCarousel testimonials={testimonials} />
        </section>

        {/* 11. From the blog */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-accent text-2xl text-secondary">Tasteiy Journal</p>
              <h2 className="font-heading text-3xl font-bold text-neutral">From the Blog</h2>
            </div>
            <Link href="/blog" className="text-sm font-semibold text-secondary hover:underline">
              Read all stories →
            </Link>
          </div>

          {blogs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {blogs.map((post) => (
                <BlogCard key={post._id} post={post} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <BlogCardSkeleton />
              <BlogCardSkeleton />
              <BlogCardSkeleton />
            </div>
          )}
        </section>

        {/* 12. Newsletter */}
        <NewsletterSection />

        {/* 13. FAQ */}
        <FaqSection />
      </div>
    </>
  );
}
