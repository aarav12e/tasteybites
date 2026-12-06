"use client";

import type { TestimonialDTO } from "@tasteiy/shared";
import { BadgeCheck, Star } from "lucide-react";
import Link from "next/link";

export function TestimonialsCarousel({ testimonials }: { testimonials: TestimonialDTO[] }) {
  if (testimonials.length === 0) {
    return (
      <div className="text-center py-8 space-y-3">
        <p className="text-neutral/75">Be the first to share your Tasteiy kitchen experience!</p>
        <Link href="/testimonials" className="btn btn-primary btn-sm">
          Share Your Thoughts
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {testimonials.slice(0, 6).map((item) => (
        <article
          key={item._id}
          className="bg-base-200 border border-base-300 rounded-box p-6 flex flex-col justify-between gap-4"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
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
                <span className="inline-flex items-center gap-1 text-xs font-medium text-accent">
                  <BadgeCheck className="w-4 h-4" /> Verified Buyer
                </span>
              ) : null}
            </div>

            <p className="text-sm text-neutral/90 italic leading-relaxed">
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
  );
}
