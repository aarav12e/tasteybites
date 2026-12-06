"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  testimonialCreateSchema,
  type TestimonialCreateInput,
  type TestimonialDTO,
} from "@tasteiy/shared";
import { BadgeCheck, MessageSquarePlus, Star } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import useSWR from "swr";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";

export default function TestimonialsPage() {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useSWR(`/testimonials?page=${page}&limit=9`, (url) =>
    apiFetch<{ items: TestimonialDTO[]; summary: { avgRating: number; reviewCount: number } }>(url)
  );

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TestimonialCreateInput>({
    resolver: zodResolver(testimonialCreateSchema),
    defaultValues: {
      name: "",
      city: "",
      email: "",
      rating: 5,
      message: "",
      type: "review",
      website: "",
    },
  });

  const currentRating = watch("rating");

  const onSubmit = async (values: TestimonialCreateInput) => {
    try {
      const res = await apiFetch<{ message: string }>("/testimonials", {
        method: "POST",
        body: JSON.stringify(values),
      });
      notify.success(res.data.message);
      reset();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Could not submit feedback");
    }
  };

  const items = data?.data.items || [];
  const summary = data?.data.summary;
  const meta = data?.meta;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-12">
      <header className="space-y-2 border-b border-base-300 pb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-accent text-2xl text-secondary">Community Love</p>
          <h1 className="text-4xl font-heading font-bold text-neutral">
            Customer Reviews &amp; Kitchen Suggestions
          </h1>
          <p className="text-sm text-neutral/80 mt-1">
            All submissions are reviewed by our team before appearing publicly.
          </p>
        </div>

        {summary ? (
          <div className="bg-base-200 border border-base-300 rounded-box px-5 py-3 flex items-center gap-3">
            <Star className="w-6 h-6 fill-primary text-primary" />
            <div>
              <p className="font-bold text-lg text-neutral">{summary.avgRating} / 5.0</p>
              <p className="text-xs text-neutral/70">
                Based on {summary.reviewCount} approved reviews
              </p>
            </div>
          </div>
        ) : null}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Approved Reviews List */}
        <div className="lg:col-span-7 space-y-6">
          {isLoading ? (
            <div className="space-y-4">
              <div className="skeleton h-32 w-full rounded-box" />
              <div className="skeleton h-32 w-full rounded-box" />
              <div className="skeleton h-32 w-full rounded-box" />
            </div>
          ) : items.length > 0 ? (
            <>
              <div className="space-y-4">
                {items.map((item) => (
                  <article
                    key={item._id}
                    className="bg-base-200 border border-base-300 rounded-box p-6 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex gap-0.5">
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
                    <p className="text-neutral/90 italic break-words">&ldquo;{item.message}&rdquo;</p>
                    <div className="flex items-center justify-between text-xs text-neutral/75 pt-2 border-t border-base-300">
                      <span className="font-semibold text-neutral">
                        {item.name} · {item.city}
                      </span>
                      <span className="badge badge-sm bg-base-100 border-base-300 capitalize">
                        {item.type}
                      </span>
                    </div>
                  </article>
                ))}
              </div>

              {meta && meta.totalPages > 1 ? (
                <div className="flex justify-center gap-2 pt-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="btn btn-sm btn-outline"
                  >
                    Previous
                  </button>
                  <span className="btn btn-sm btn-ghost no-animation">
                    Page {meta.page} of {meta.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= meta.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="btn btn-sm btn-outline"
                  >
                    Next
                  </button>
                </div>
              ) : null}
            </>
          ) : (
            <div className="bg-base-200 border border-base-300 rounded-box p-10 text-center">
              <p className="text-neutral/75">No approved testimonials yet. Share yours on the right!</p>
            </div>
          )}
        </div>

        {/* Submission Form */}
        <aside className="lg:col-span-5">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="bg-base-200 border border-base-300 rounded-box p-5 sm:p-6 space-y-4 lg:sticky lg:top-24"
          >
            <h2 className="font-heading text-2xl font-bold text-neutral flex items-center gap-2">
              <MessageSquarePlus className="w-5 h-5 text-secondary" />
              Share Your Thoughts
            </h2>

            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              {...register("website")}
            />

            <div>
              <label className="label-text text-xs font-medium">Submission Type</label>
              <select
                className="select select-bordered w-full bg-base-100 mt-1"
                {...register("type")}
              >
                <option value="review">Product Review</option>
                <option value="suggestion">Snack Suggestion / Idea</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="label-text text-xs font-medium">Your Name *</label>
                <input
                  type="text"
                  className="input input-bordered w-full bg-base-100 mt-1"
                  {...register("name")}
                />
                {errors.name ? (
                  <p className="text-xs text-error mt-1">{errors.name.message}</p>
                ) : null}
              </div>
              <div>
                <label className="label-text text-xs font-medium">City *</label>
                <input
                  type="text"
                  className="input input-bordered w-full bg-base-100 mt-1"
                  {...register("city")}
                />
                {errors.city ? (
                  <p className="text-xs text-error mt-1">{errors.city.message}</p>
                ) : null}
              </div>
            </div>

            <div>
              <label className="label-text text-xs font-medium">
                Email (optional — unlocks Verified Buyer badge if you ordered!)
              </label>
              <input
                type="email"
                className="input input-bordered w-full bg-base-100 mt-1"
                {...register("email")}
              />
            </div>

            <div>
              <label className="label-text text-xs font-medium block mb-1">Rating *</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setValue("rating", star)}
                    aria-label={`Rate ${star} stars`}
                    className="btn btn-sm btn-ghost px-1.5"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= currentRating ? "fill-primary text-primary" : "text-base-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label-text text-xs font-medium">Your Review or Idea *</label>
              <textarea
                rows={4}
                placeholder="Tell us what you loved or what snack we should make next..."
                className="textarea textarea-bordered w-full bg-base-100 mt-1"
                {...register("message")}
              />
              {errors.message ? (
                <p className="text-xs text-error mt-1">{errors.message.message}</p>
              ) : null}
            </div>

            <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full">
              {isSubmitting ? "Submitting..." : "Submit for Approval"}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
