"use client";

import type { TestimonialDTO } from "@tasteiy/shared";
import { BadgeCheck, Star } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

export function TestimonialsCarousel({ testimonials }: { testimonials: TestimonialDTO[] }) {
  const [filter, setFilter] = useState<"all" | "review" | "suggestion">("all");

  const filtered = useMemo(() => {
    if (filter === "all") return testimonials;
    return testimonials.filter((t) => t.type === filter);
  }, [testimonials, filter]);

  if (testimonials.length === 0) {
    return (
      <div className="text-center py-8 space-y-3 bg-base-200 border border-base-300 rounded-box">
        <p className="text-neutral/75">Be the first to share your Tasteiy kitchen experience!</p>
        <Link href="/testimonials" className="btn btn-primary btn-sm rounded-full">
          Share Your Thoughts
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: "all" as const, label: "All Stories" },
          { key: "review" as const, label: "Verified Reviews" },
          { key: "suggestion" as const, label: "Snack Ideas" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`btn btn-xs h-8 px-4 rounded-full ${
              filter === tab.key
                ? "btn-neutral text-neutral-content"
                : "bg-base-200 border-base-300 text-neutral"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {filtered.slice(0, 6).map((item) => (
            <article
              key={item._id}
              className="bg-base-200/80 border border-base-300 hover:border-primary/70 hover:shadow-md transition-[border-color,box-shadow] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 min-w-0"
            >
              <div className="space-y-3 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-0.5" aria-label={`${item.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-4 h-4 ${
                          idx < item.rating ? "fill-primary text-primary" : "text-base-300"
                        }`}
                      />
                    ))}
                  </div>
                  {item.verifiedBuyer ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-accent shrink-0">
                      <BadgeCheck className="w-4 h-4" /> Verified Buyer
                    </span>
                  ) : null}
                </div>

                <p className="text-sm text-neutral/90 italic leading-relaxed break-words">
                  &ldquo;{item.message}&rdquo;
                </p>
              </div>

              <div className="pt-3 border-t border-base-300 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm text-neutral">{item.name}</p>
                  <p className="text-xs text-neutral/70">{item.city}</p>
                </div>
                <span className="badge badge-sm bg-base-100 border-base-300 capitalize">
                  {item.type}
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-base-200 border border-base-300 rounded-box p-8 text-center text-sm text-neutral/75">
          No entries in this category yet.
        </div>
      )}
    </div>
  );
}
