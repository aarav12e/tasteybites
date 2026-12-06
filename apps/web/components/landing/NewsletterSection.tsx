"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { newsletterSchema, type NewsletterInput } from "@tasteiy/shared";
import { Instagram, MessageCircle, Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { apiFetch } from "@/lib/api";
import { publicEnv } from "@/lib/env";
import { notify } from "@/lib/notify";

export function NewsletterSection() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterInput>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: "", website: "" },
  });

  const onSubmit = async (values: NewsletterInput) => {
    try {
      const res = await apiFetch<{ subscribed: boolean; alreadySubscribed: boolean }>(
        "/newsletter",
        {
          method: "POST",
          body: JSON.stringify(values),
        }
      );
      if (res.data.alreadySubscribed) {
        notify.info("You are already part of the Tasteiy family!");
      } else {
        notify.success("Welcome! Watch your inbox for festive recipes & snack drops.");
      }
      reset();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Could not subscribe right now");
    }
  };

  const whatsappNum = (publicEnv.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210").replace(/\D/g, "");

  return (
    <section className="bg-neutral text-neutral-content rounded-box p-8 sm:p-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-3">
          <p className="font-accent text-2xl text-primary">Join the Heritage Kitchen</p>
          <h2 className="font-heading text-3xl font-bold">
            Get Fresh Batch Alerts &amp; Festival Offers
          </h2>
          <p className="text-sm text-neutral-content/80">
            Zero spam — just seasonal snack launches, grandmother&apos;s storage tips, and
            exclusive subscriber coupon codes.
          </p>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
              {...register("website")}
            />
            <div className="flex-1">
              <input
                type="email"
                placeholder="you@example.com"
                aria-label="Email address"
                className="input input-bordered w-full bg-base-100 text-neutral"
                {...register("email")}
              />
              {errors.email ? (
                <p className="text-xs text-warning mt-1">{errors.email.message}</p>
              ) : null}
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary gap-2 shrink-0"
            >
              <Send className="w-4 h-4" />
              {isSubmitting ? "Joining..." : "Subscribe"}
            </button>
          </form>

          <div className="flex flex-wrap gap-4 text-xs text-neutral-content/85 pt-1">
            <a
              href="https://instagram.com/tasteiy"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-primary"
            >
              <Instagram className="w-4 h-4" /> Follow on Instagram
            </a>
            <a
              href={`https://wa.me/${whatsappNum}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-primary"
            >
              <MessageCircle className="w-4 h-4" /> Order / Support on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
