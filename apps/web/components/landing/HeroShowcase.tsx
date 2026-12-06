"use client";

import { formatINR, type ProductDTO } from "@tasteiy/shared";
import { ArrowRight, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary";

const FALLBACK_SLIDES = [
  {
    name: "Hand-Twisted Kai Murukku",
    slug: "hand-twisted-kai-murukku-250g",
    price: 220,
    image: "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
    alt: "Hand-twisted South Indian Kai Murukku",
  },
];

export function HeroShowcase({ products }: { products: ProductDTO[] }) {
  const slides =
    products.length > 0
      ? products.slice(0, 4).map((p) => ({
          name: p.name,
          slug: p.slug,
          price: p.weightOptions?.[0]?.price || p.price,
          image: p.images?.[0]?.url || FALLBACK_SLIDES[0].image,
          alt: p.images?.[0]?.alt || p.name,
        }))
      : FALLBACK_SLIDES;

  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const id = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(id);
  }, [slides.length]);

  const current = slides[activeIdx] || slides[0];

  return (
    <section className="heritage-pattern border-b border-base-300">
      <div className="max-w-7xl mx-auto px-4 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 bg-base-200 border border-base-300 px-3.5 py-1.5 rounded-full text-xs font-medium text-neutral">
            <Sparkles className="w-4 h-4 text-secondary" />
            <span>Fresh Small-Batch Heritage Snacks</span>
          </div>

          <h1 className="font-heading font-bold text-neutral">
            Heirloom Crunch, <span className="text-secondary">Handmade</span> Daily.
          </h1>

          <p className="font-accent text-2xl sm:text-3xl text-secondary">
            Grandmother&apos;s recipes, cold-pressed oils &amp; pure palm jaggery — zero
            preservatives.
          </p>

          <p className="text-neutral/85 max-w-xl leading-relaxed">
            Discover crisp hand-twisted Kai Murukku, smoky Karupatti Sesame Chikki, and spicy
            Madras Mixture packed fresh from our heritage kitchen and delivered across India.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/shop" className="btn btn-primary btn-lg gap-2 shadow-sm">
              Shop Now
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/about" className="btn btn-outline btn-lg border-neutral text-neutral">
              Read Our Story
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative bg-base-200 border border-base-300 rounded-box p-4 shadow-md">
            <Link href={`/shop/${current.slug}`} className="block relative aspect-square rounded-xl overflow-hidden bg-base-300">
              <Image
                src={optimizeCloudinaryUrl(current.image, 900)}
                alt={current.alt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover transition-opacity duration-500"
              />
              <span className="absolute top-3 left-3 badge bg-accent text-accent-content border-none">
                Handmade
              </span>
            </Link>

            <div className="mt-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-heading font-bold text-lg text-neutral">{current.name}</p>
                <p className="text-sm font-semibold text-secondary">
                  Starting at {formatINR(current.price)}
                </p>
              </div>
              {slides.length > 1 ? (
                <div className="flex gap-1.5">
                  {slides.map((s, idx) => (
                    <button
                      key={s.slug}
                      type="button"
                      aria-label={`Show ${s.name}`}
                      onClick={() => setActiveIdx(idx)}
                      className={`h-2.5 rounded-full transition-all ${
                        idx === activeIdx ? "w-6 bg-secondary" : "w-2.5 bg-base-300"
                      }`}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
