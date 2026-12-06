import type {
  BlogPostDTO,
  CategoryDTO,
  ProductDTO,
  StoreSettingsDTO,
  TestimonialDTO,
} from "@tasteiy/shared";
import {
  ArrowRight,
  Award,
  ChefHat,
  Flame,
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
import { HorizontalCravingShowcase } from "@/components/landing/HorizontalCravingShowcase";
import { OffersBanner } from "@/components/landing/OffersBanner";
import { ScrollReveal } from "@/components/landing/ScrollReveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { BlogCardSkeleton } from "@/components/skeletons/BlogCardSkeleton";
import { ProductCardSkeleton } from "@/components/skeletons/ProductCardSkeleton";
import { FALLBACK_CATEGORIES } from "@/data/snacks";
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
  title: `${publicEnv.NEXT_PUBLIC_SITE_NAME} — Handmade Thekua, Pedakiya, Tilkut, Lai, Malpua, Nimki & Sev`,
  description:
    "Order authentic handmade Desi Ghee Thekua, Khoya Pedakiya, Gaya Tilkut, Murmura Lai, Kesar Malpua, Banana Pua, Ajwain Nimki & Masala Besan Sev crafted fresh.",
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

  const displayCategories =
    categories.length > 0
      ? categories.map((c) => ({
          _id: c._id,
          name: c.name,
          slug: c.slug,
          description: c.description || "",
          imageUrl: c.image?.url || "/images/thekua.jpg",
        }))
      : FALLBACK_CATEGORIES;

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: publicEnv.NEXT_PUBLIC_SITE_NAME,
    url: publicEnv.NEXT_PUBLIC_SITE_URL,
    description:
      "Traditional handmade Indian snacks & festive sweets: Thekua, Pedakiya, Tilkut, Lai, Malpua, Pua, Nimki, and Sev.",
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

      {/* 1. Bold CRUX-Style Hero + Green Marquee Ticker */}
      <HeroShowcase />

      {/* 2. Quality Trust Strip */}
      <section aria-label="Our Kitchen Promises" className="bg-base-200 border-b border-base-300">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:py-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 text-center">
          {[
            { icon: Award, label: "100% Authentic Recipes" },
            { icon: Leaf, label: "Zero Preservatives" },
            { icon: ChefHat, label: "Pure Desi Ghee & Jaggery" },
            { icon: Lock, label: "Secure Razorpay Payments" },
            { icon: Truck, label: "Pan-India Airtight Delivery" },
          ].map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex flex-col items-center gap-1 text-neutral last:col-span-2 sm:last:col-span-1"
            >
              <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-secondary" />
              <span className="text-[11px] sm:text-sm font-medium">{label}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 space-y-10 sm:space-y-16 py-6 sm:py-12">
        {/* 3. Shop by Category */}
        <section className="space-y-4 sm:space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-accent text-xl sm:text-2xl text-secondary">Curated Shelves</p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-neutral">
                Explore Our Heritage Snacks
              </h2>
            </div>
            <Link
              href="/shop"
              className="btn btn-outline btn-xs sm:btn-sm border-neutral text-neutral rounded-full px-3.5 sm:px-4"
            >
              View All 8 Classics
            </Link>
          </div>

          <ScrollReveal
            staggerSelector=".menu-cat-card"
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5"
          >
            {displayCategories.map((cat) => (
              <Link
                key={cat._id}
                href={`/shop?category=${cat.slug}`}
                className="menu-cat-card card bg-base-200/80 border border-base-300 hover:border-secondary hover:shadow-lg transition-[border-color,box-shadow] duration-200 overflow-hidden group rounded-2xl"
              >
                <div className="relative h-32 sm:h-48 bg-base-300 overflow-hidden">
                  <Image
                    src={optimizeCloudinaryUrl(cat.imageUrl, 600)}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 50vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-3 sm:p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-heading text-sm sm:text-lg font-bold text-neutral group-hover:text-secondary transition-colors line-clamp-1">
                      {cat.name}
                    </h3>
                    {cat.description ? (
                      <p className="text-[11px] sm:text-xs text-neutral/75 line-clamp-2 mt-0.5 sm:mt-1">
                        {cat.description}
                      </p>
                    ) : null}
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-neutral/40 group-hover:text-secondary group-hover:translate-x-1 transition-all shrink-0" />
                </div>
              </Link>
            ))}
          </ScrollReveal>
        </section>
      </div>

      {/* 4. GSAP Pinned Horizontal Showcase */}
      <HorizontalCravingShowcase products={products} />

      <div className="max-w-7xl mx-auto px-4 space-y-10 sm:space-y-16 lg:space-y-20 py-6 sm:py-12 lg:py-14">
        {/* 5. Best Sellers Carousel */}
        <ScrollReveal className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-accent text-xl sm:text-2xl text-secondary">Customer Favourites</p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-neutral">
                Best-Selling Snacks &amp; Festive Sweets
              </h2>
            </div>
            <Link
              href="/shop?sort=popular"
              className="text-sm font-semibold text-secondary hover:underline"
            >
              Explore all →
            </Link>
          </div>
          <BestSellersCarousel products={products} />
        </ScrollReveal>

        {/* 6. Dual Feature: Thekua & Pedakiya + Nimki, Sev, Tilkut & Lai */}
        <ScrollReveal staggerSelector=".dual-feature-card" className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <Link
            href="/shop?category=thekua-pedakiya"
            className="dual-feature-card group relative rounded-3xl overflow-hidden border border-base-300 bg-neutral text-neutral-content min-h-[215px] sm:min-h-[280px] flex items-end p-5 sm:p-8 shadow-md"
          >
            <Image
              src="/images/pedakiya.jpg"
              alt="Hand-braided Khoya Pedakiya and Desi Ghee Thekua"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover opacity-75 group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="relative z-10 space-y-2">
              <span className="badge bg-primary text-primary-content border-none font-semibold">
                Pure Desi Ghee
              </span>
              <h3 className="font-heading text-xl sm:text-3xl font-bold text-white">
                Thekua &amp; Khoya Pedakiya
              </h3>
              <p className="text-xs sm:text-sm text-white/85 max-w-md">
                Wooden-stamped jaggery Thekua and flaky mawa-pistachio Pedakiya made fresh in
                small batches.
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary pt-1">
                Shop Festive Classics{" "}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </Link>

          <Link
            href="/shop?category=nimki-sev"
            className="dual-feature-card group relative rounded-3xl overflow-hidden border border-base-300 bg-neutral text-neutral-content min-h-[215px] sm:min-h-[280px] flex items-end p-5 sm:p-8 shadow-md"
          >
            <Image
              src="/images/nimki-sev.jpg"
              alt="Flaky diamond Ajwain Nimki and crunchy Besan Sev"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover opacity-75 group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="relative z-10 space-y-2">
              <span className="badge bg-accent text-accent-content border-none font-semibold">
                Chai-Time Crunch
              </span>
              <h3 className="font-heading text-xl sm:text-3xl font-bold text-white">
                Ajwain Nimki &amp; Besan Sev
              </h3>
              <p className="text-xs sm:text-sm text-white/85 max-w-md">
                Crisp diamond-cut Nimki and light hing-spiced Besan Sev cooked in fresh cold-pressed
                oil.
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary pt-1">
                Shop Savoury Crunch{" "}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </span>
            </div>
          </Link>
        </ScrollReveal>

        {/* 7. Our Heritage Kitchen Story */}
        <ScrollReveal>
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center bg-base-200/80 border border-base-300 rounded-3xl p-4 sm:p-10">
            <div className="lg:col-span-6 relative aspect-[4/3] rounded-2xl overflow-hidden bg-base-300">
              <Image
                src="/images/heritage-spread.jpg"
                alt="Handcrafted Thekua, Pedakiya, Tilkut, Lai, Malpua, and Nimki in brass platters"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="lg:col-span-6 space-y-3 sm:space-y-4">
              <p className="font-accent text-xl sm:text-2xl text-secondary">Inside Our Heritage Kitchen</p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-neutral">
                Grandmother&apos;s Recipes — Honest Ghee, Jaggery &amp; Zero Shortcuts
              </h2>
              <p className="text-neutral/85 leading-relaxed">
                From stamping crisp whole-wheat Thekua on carved wooden sanchas and braiding khoya
                Pedakiya by hand, to pounding Gaya-style Tilkut, rolling Lai ladoos, and frying
                golden Malpua, Pua, Nimki, and Sev — every jar tastes genuinely homemade.
              </p>
              <ul className="space-y-2 text-sm text-neutral">
                <li className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-secondary" /> Pure desi ghee &amp; fresh
                  cold-pressed groundnut oil — never reused
                </li>
                <li className="flex items-center gap-2">
                  <HeartHandshake className="w-4 h-4 text-accent" /> Organic sugarcane jaggery,
                  toasted white sesame &amp; stone-ground flours
                </li>
              </ul>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link href="/about" className="btn btn-primary rounded-full px-6">
                  Read Our Full Story
                </Link>
                <Link
                  href="/shop"
                  className="btn btn-outline border-neutral text-neutral rounded-full px-6"
                >
                  Browse All 8 Snacks
                </Link>
              </div>
            </div>
          </section>
        </ScrollReveal>

        {/* 8. How It's Made (4 steps) */}
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="font-accent text-xl sm:text-2xl text-secondary">From Grain &amp; Til to Dabba</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-neutral">How Every Batch Is Made</h2>
          </div>

          <ScrollReveal
            staggerSelector=".step-card"
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5"
          >
            {[
              {
                step: "01",
                icon: ChefHat,
                title: "Stone-Ground Atta & Roasted Til",
                desc: "Whole wheat, chana besan, white sesame, and murmura roasted fresh daily.",
              },
              {
                step: "02",
                icon: Sparkles,
                title: "Hand-Stamped & Braided",
                desc: "Thekua pressed on wooden sanchas, Pedakiya braided by hand, and Nimki hand-cut.",
              },
              {
                step: "03",
                icon: Flame,
                title: "Desi Ghee & Cold-Pressed Oil",
                desc: "Malpua, Pua & Thekua cooked in pure ghee; Nimki & Sev in fresh groundnut oil.",
              },
              {
                step: "04",
                icon: Truck,
                title: "Airtight & Cushioned Delivery",
                desc: "Cooled naturally and sealed in moisture-proof pouches for Pan-India dispatch.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="step-card bg-base-200/80 border border-base-300 hover:border-primary/70 hover:shadow-md transition-[border-color,box-shadow] rounded-2xl p-4 sm:p-6 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-accent text-2xl sm:text-3xl text-secondary font-bold">
                      {item.step}
                    </span>
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-secondary" />
                  </div>
                  <h3 className="font-heading text-sm sm:text-lg font-bold text-neutral">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral/80">{item.desc}</p>
                </div>
              );
            })}
          </ScrollReveal>
        </section>

        {/* 9. Offers Banner */}
        <OffersBanner freeShippingAbove={settings?.freeShippingAbove ?? 699} />

        {/* 10. Testimonials */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-accent text-xl sm:text-2xl text-secondary">Words from Our Tables</p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-neutral">
                Customer Reviews &amp; Ideas
              </h2>
            </div>
            <Link href="/testimonials" className="btn btn-primary btn-sm rounded-full px-4">
              Share Your Review
            </Link>
          </div>
          <TestimonialsCarousel testimonials={testimonials} />
        </section>

        {/* 11. Heritage Food Blog */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-accent text-xl sm:text-2xl text-secondary">Tasteiy Journal</p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-neutral">From the Blog</h2>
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
