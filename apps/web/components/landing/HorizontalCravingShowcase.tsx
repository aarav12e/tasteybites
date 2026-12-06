"use client";

import { formatINR, type ProductDTO } from "@tasteiy/shared";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cookie,
  Flame,
  ShoppingBag,
  Sparkles,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { FALLBACK_SHOWCASE_SLIDES, SHOWCASE_CARD_THEMES } from "@/data/snacks";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { notify } from "@/lib/notify";
import { useCartStore } from "@/stores/cart-store";

interface ShowcaseSlide {
  id: string;
  product?: ProductDTO;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  price: number;
  weightLabel: string;
  stock: number;
  image: string;
  ratingAvg: number;
  theme: (typeof SHOWCASE_CARD_THEMES)[number];
}

export function HorizontalCravingShowcase({ products }: { products: ProductDTO[] }) {
  const pinHostRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const lastIndexRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);

  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);

  const slides: ShowcaseSlide[] = useMemo(() => {
    if (products.length >= 3) {
      return products.slice(0, 6).map((p, idx) => {
        const firstWeight = p.weightOptions?.[0];
        return {
          id: p._id,
          product: p,
          name: p.name,
          slug: p.slug,
          tagline: p.spiceLevel === "sweet" ? "Traditional Sweet" : "Savoury Crunch",
          description: p.shortDescription,
          price: firstWeight?.price || p.price,
          weightLabel: firstWeight?.label || "",
          stock: firstWeight?.stock ?? p.stock,
          image: p.images?.[0]?.url || "/images/thekua.jpg",
          ratingAvg: p.ratingAvg,
          theme: SHOWCASE_CARD_THEMES[idx % SHOWCASE_CARD_THEMES.length],
        };
      });
    }
    return FALLBACK_SHOWCASE_SLIDES.map((s, idx) => ({
      ...s,
      theme: SHOWCASE_CARD_THEMES[idx % SHOWCASE_CARD_THEMES.length],
    }));
  }, [products]);

  useIsomorphicLayoutEffect(() => {
    const section = sectionRef.current;
    const container = containerRef.current;
    const track = trackRef.current;
    if (!section || !container || !track) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const getScrollDist = () => {
        const style = window.getComputedStyle(container);
        const padLeft = parseFloat(style.paddingLeft) || 0;
        const padRight = parseFloat(style.paddingRight) || 0;
        const visibleWidth = container.clientWidth - padLeft - padRight;
        return Math.max(320, track.scrollWidth - visibleWidth);
      };

      const tween = gsap.to(track, {
        x: () => -getScrollDist(),
        ease: "none",
        force3D: true,
        scrollTrigger: {
          trigger: section,
          start: "top top+=92",
          end: () => `+=${getScrollDist()}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.25,
          anticipatePin: 1,
          fastScrollEnd: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              const scale = Math.max(0.12, self.progress);
              progressBarRef.current.style.transform = `scaleX(${scale})`;
            }
            const idx = Math.min(
              slides.length - 1,
              Math.round(self.progress * (slides.length - 1))
            );
            if (idx !== lastIndexRef.current) {
              lastIndexRef.current = idx;
              setActiveIndex(idx);
            }
          },
        },
      });

      stRef.current = tween.scrollTrigger || null;

      // Forward horizontal two-finger trackpad swipes into smooth vertical scroll while pinned on desktop
      const onWheel = (e: WheelEvent) => {
        if (!stRef.current?.isActive) return;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
          e.preventDefault();
          window.scrollBy({ top: e.deltaX, behavior: "auto" });
        }
      };

      section.addEventListener("wheel", onWheel, { passive: false });

      const refreshTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 300);

      return () => {
        section.removeEventListener("wheel", onWheel);
        window.clearTimeout(refreshTimer);
        stRef.current = null;
      };
    });

    return () => {
      stRef.current = null;
      mm.revert();
    };
  }, [slides.length]);

  useEffect(() => {
    if (typeof window === "undefined" || window.innerWidth >= 768) return;
    if (progressBarRef.current) {
      const ratio = (activeIndex + 1) / Math.max(1, slides.length);
      progressBarRef.current.style.transform = `scaleX(${Math.max(0.15, ratio)})`;
    }
  }, [activeIndex, slides.length]);

  const scrollToSlide = (targetIdx: number) => {
    const clamped = Math.max(0, Math.min(slides.length - 1, targetIdx));
    if (typeof window !== "undefined" && window.innerWidth >= 768 && stRef.current) {
      const st = stRef.current;
      const ratio = slides.length > 1 ? clamped / (slides.length - 1) : 0;
      const targetY = st.start + (st.end - st.start) * ratio;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    } else {
      lastIndexRef.current = clamped;
      setActiveIndex(clamped);
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (window.innerWidth >= 768 || e.touches.length !== 1) return;
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (window.innerWidth >= 768 || !touchStartRef.current || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    // Only advance slide on an intentional horizontal swipe so vertical scrolling never stutters
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) {
      scrollToSlide(activeIndex + (dx < 0 ? 1 : -1));
    }
  };

  const handleAddSlide = (slide: ShowcaseSlide) => {
    if (!slide.product || slide.stock <= 0) return;
    addItem(
      {
        productId: slide.product._id,
        slug: slide.product.slug,
        name: slide.product.name,
        image: slide.image,
        price: slide.price,
        weightLabel: slide.weightLabel,
        maxStock: slide.stock,
      },
      1
    );
    notify.success(`Added ${slide.name} to cart!`);
    openDrawer();
  };

  return (
    <div ref={pinHostRef} className="w-full max-w-full overflow-x-clip">
      <section
        ref={sectionRef}
        aria-label="Signature Heritage Snacks Horizontal Showcase"
        className="bg-base-200 border-y border-base-300 py-8 md:py-6 md:h-[calc(100vh-5.75rem)] flex flex-col justify-center overflow-hidden"
      >
        <div className="max-w-7xl mx-auto w-full px-4 mb-4 md:mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <p className="font-accent text-xl sm:text-2xl text-secondary inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span className="md:hidden">Explore Our Heritage Collection</span>
              <span className="hidden md:inline">Scroll Through Our Heritage Collection</span>
            </p>
            <h2 className="font-heading text-2xl sm:text-4xl font-bold text-neutral">
              Thekua, Pedakiya, Tilkut, Lai &amp; Nimki
            </h2>
          </div>

          <div className="flex items-center justify-between sm:justify-start gap-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-neutral/75 tabular-nums">
                0{activeIndex + 1} / 0{slides.length}
              </span>

              <div className="w-24 sm:w-36 h-2 rounded-full bg-base-300 overflow-hidden">
                <div
                  ref={progressBarRef}
                  style={{ transform: "scaleX(0.2)" }}
                  className="h-full w-full origin-left bg-secondary rounded-full transition-transform duration-300 md:transition-none"
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                aria-label="Previous snack"
                disabled={activeIndex <= 0}
                onClick={() => scrollToSlide(activeIndex - 1)}
                className="btn btn-circle btn-sm bg-base-100 border-base-300 text-neutral disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next snack"
                disabled={activeIndex >= slides.length - 1}
                onClick={() => scrollToSlide(activeIndex + 1)}
                className="btn btn-circle btn-sm bg-base-100 border-base-300 text-neutral disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile: pan-y locked carousel (zero diagonal shake); Desktop: GSAP horizontal scroll track */}
        <div
          ref={containerRef}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="w-full overflow-hidden touch-pan-y md:px-[max(1rem,calc((100vw-80rem)/2+1rem))]"
        >
          <div
            ref={trackRef}
            style={{ "--slide-idx": String(activeIndex) } as CSSProperties}
            className="mobile-slider-track flex gap-0 md:gap-7 w-full md:w-max transition-transform duration-300 ease-out md:transition-none will-change-transform pb-1 md:pb-2"
          >
            {slides.map((slide, idx) => (
              <div key={slide.id} className="w-full px-4 shrink-0 md:w-[460px] md:px-0">
                <article
                  className={`h-full rounded-3xl border-2 p-4 sm:p-6 shadow-md md:shadow-lg hover:shadow-xl transition-shadow duration-200 flex flex-col justify-between gap-3.5 sm:gap-4 ${slide.theme.bg}`}
                >
                  <div className="space-y-3 sm:space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${slide.theme.badgeBg} ${slide.theme.badgeText}`}
                      >
                        {slide.tagline.toLowerCase().includes("savoury") ? (
                          <Flame className="w-3.5 h-3.5" />
                        ) : (
                          <Cookie className="w-3.5 h-3.5" />
                        )}
                        {slide.tagline}
                      </span>
                      <span className={`font-accent text-2xl font-bold ${slide.theme.text}`}>
                        0{idx + 1}
                      </span>
                    </div>

                    <Link
                      href={slide.slug ? `/shop/${slide.slug}` : "/shop"}
                      className="block relative aspect-[16/10] sm:aspect-[16/9] rounded-2xl overflow-hidden bg-black/10 group"
                    >
                      <Image
                        src={optimizeCloudinaryUrl(slide.image, 800)}
                        alt={slide.name}
                        fill
                        sizes="(max-width: 768px) 92vw, 460px"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute bottom-2.5 right-2.5 badge bg-base-100/95 text-neutral border-none font-semibold gap-1 shadow">
                        <Star className="w-3 h-3 fill-primary text-primary" />
                        {slide.ratingAvg.toFixed(1)}
                      </span>
                    </Link>

                    <div className="space-y-1">
                      <Link href={slide.slug ? `/shop/${slide.slug}` : "/shop"}>
                        <h3 className={`font-heading text-xl sm:text-2xl font-bold ${slide.theme.text}`}>
                          {slide.name}
                        </h3>
                      </Link>
                      <p className={`text-xs sm:text-sm leading-relaxed line-clamp-2 ${slide.theme.muted}`}>
                        {slide.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-current/15">
                    <div>
                      <span className={`text-xl sm:text-2xl font-bold ${slide.theme.text}`}>
                        {formatINR(slide.price)}
                      </span>
                      {slide.weightLabel ? (
                        <span className={`block text-[11px] ${slide.theme.muted}`}>
                          {slide.weightLabel}
                        </span>
                      ) : null}
                    </div>

                    {slide.product ? (
                      <button
                        type="button"
                        disabled={slide.stock <= 0}
                        onClick={() => handleAddSlide(slide)}
                        className={`btn btn-sm sm:btn-md border-none rounded-full px-5 gap-2 shadow-sm ${slide.theme.btnClass}`}
                      >
                        <ShoppingBag className="w-4 h-4" />
                        {slide.stock <= 0 ? "Sold Out" : "Add to Cart"}
                      </button>
                    ) : (
                      <Link
                        href="/shop"
                        className={`btn btn-sm sm:btn-md border-none rounded-full px-5 gap-2 shadow-sm ${slide.theme.btnClass}`}
                      >
                        Shop Now <ArrowRight className="w-4 h-4" />
                      </Link>
                    )}
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile dot navigation so users can jump cleanly between snacks */}
        <div className="flex md:hidden items-center justify-center gap-2 pt-4 px-4">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`View ${slide.name}`}
              onClick={() => scrollToSlide(idx)}
              className={`h-2 rounded-full transition-all duration-200 ${
                idx === activeIndex ? "w-6 bg-secondary" : "w-2 bg-base-300"
              }`}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
