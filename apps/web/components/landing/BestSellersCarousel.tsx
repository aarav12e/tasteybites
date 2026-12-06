"use client";

import type { ProductDTO } from "@tasteiy/shared";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { ProductCard } from "@/components/product/ProductCard";

export function BestSellersCarousel({ products }: { products: ProductDTO[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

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
    <div className="relative">
      <div className="flex justify-end gap-2 mb-4">
        <button
          type="button"
          onClick={() => scroll("left")}
          aria-label="Scroll products left"
          className="btn btn-circle btn-sm bg-base-200 border-base-300"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => scroll("right")}
          aria-label="Scroll products right"
          className="btn btn-circle btn-sm bg-base-200 border-base-300"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 scrollbar-thin"
      >
        {products.map((product) => (
          <div
            key={product._id}
            className="min-w-[270px] sm:min-w-[290px] max-w-[300px] snap-start shrink-0"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </div>
  );
}
