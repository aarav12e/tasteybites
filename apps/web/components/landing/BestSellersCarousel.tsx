"use client";

import type { ProductDTO } from "@tasteiy/shared";
import { ChevronLeft, ChevronRight } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { ProductCard } from "@/components/product/ProductCard";

const QuickViewModal = dynamic(
  () => import("@/components/product/QuickViewModal").then((m) => m.QuickViewModal),
  { ssr: false }
);

export function BestSellersCarousel({ products }: { products: ProductDTO[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState("all");
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductDTO | null>(null);

  const categoryTabs = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of products) {
      if (typeof p.category === "object" && p.category?.slug && p.category?.name) {
        map.set(p.category.slug, p.category.name);
      }
    }
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }));
  }, [products]);

  const filtered = useMemo(() => {
    if (activeCategory === "all") return products;
    return products.filter(
      (p) => typeof p.category === "object" && p.category?.slug === activeCategory
    );
  }, [products, activeCategory]);

  const updateScrollButtons = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  useEffect(() => {
    updateScrollButtons();
  }, [filtered]);

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    const amount = dir === "left" ? -340 : 340;
    scrollRef.current.scrollBy({ left: amount, behavior: "smooth" });
  };

  if (products.length === 0) {
    return (
      <p className="text-center text-neutral/70 py-8">
        Fresh batches are arriving shortly. Check back soon!
      </p>
    );
  }

  return (
    <div className="space-y-4 w-full min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {categoryTabs.length > 1 ? (
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 max-w-full min-w-0">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`btn btn-xs h-8 px-3.5 rounded-full ${
                activeCategory === "all"
                  ? "btn-neutral text-neutral-content"
                  : "bg-base-200 border-base-300 text-neutral"
              }`}
            >
              All
            </button>
            {categoryTabs.map((tab) => (
              <button
                key={tab.slug}
                type="button"
                onClick={() => setActiveCategory(tab.slug)}
                className={`btn btn-xs h-8 px-3.5 rounded-full ${
                  activeCategory === tab.slug
                    ? "btn-primary text-primary-content"
                    : "bg-base-200 border-base-300 text-neutral"
                }`}
              >
                {tab.name}
              </button>
            ))}
          </div>
        ) : (
          <div />
        )}

        <div className="hidden md:flex gap-2 shrink-0">
          <button
            type="button"
            disabled={!canScrollLeft}
            onClick={() => scroll("left")}
            aria-label="Scroll products left"
            className="btn btn-circle btn-sm bg-base-200 border-base-300 disabled:opacity-35"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={!canScrollRight}
            onClick={() => scroll("right")}
            aria-label="Scroll products right"
            className="btn btn-circle btn-sm bg-base-200 border-base-300 disabled:opacity-35"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        onScroll={updateScrollButtons}
        className="grid grid-cols-2 gap-3 md:flex md:gap-5 md:overflow-x-auto md:snap-x md:snap-mandatory pb-2 md:pb-4 no-scrollbar"
      >
        {filtered.map((product) => (
          <div
            key={product._id}
            className="min-w-0 md:min-w-[285px] md:max-w-[300px] md:snap-start md:shrink-0"
          >
            <ProductCard product={product} onQuickView={setQuickViewProduct} />
          </div>
        ))}
      </div>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
}
