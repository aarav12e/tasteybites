"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { contactSchema, type ContactInput } from "@tasteiy/shared";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";

export default function ContactPage() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", phone: "", subject: "General Enquiry", message: "", website: "" },
  });

  const onSubmit = async (values: ContactInput) => {
    try {
      await apiFetch("/contact", {
        method: "POST",
        body: JSON.stringify(values),
      });
      notify.success("Message sent! Our kitchen team will reply within 24 hours.");
      reset();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Failed to send message");
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-10">
      <header className="space-y-2 text-center">
        <p className="font-accent text-2xl text-secondary">We&apos;d Love to Hear from You</p>
        <h1 className="text-4xl font-heading font-bold text-neutral">Contact Tasteiy</h1>
        <p className="text-sm text-neutral/80 max-w-xl mx-auto">
          Questions about bulk festive gifting, order status, or ingredients? Drop us a note.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-base-200 border border-base-300 rounded-box p-6 space-y-4">
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-secondary mt-0.5" />
              <div>
                <p className="font-semibold text-neutral">Email Support</p>
                <p className="text-sm text-neutral/80">namaste@tasteiy.com</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-secondary mt-0.5" />
              <div>
                <p className="font-semibold text-neutral">Phone &amp; WhatsApp</p>
                <p className="text-sm text-neutral/80">+91 98765 43210 (Mon–Sat, 9 AM – 6 PM IST)</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-secondary mt-0.5" />
              <div>
                <p className="font-semibold text-neutral">Heritage Kitchen</p>
                <p className="text-sm text-neutral/80">
                  Tasteiy Foods, Mylapore, Chennai, Tamil Nadu — 600004
                </p>
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="lg:col-span-7 bg-base-200 border border-base-300 rounded-box p-6 space-y-4"
        >
          <input type="text" tabIndex={-1} autoComplete="off" className="hidden" {...register("website")} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text text-xs font-medium">Your Name *</label>
              <input
                type="text"
                className="input input-bordered w-full bg-base-100 mt-1"
                {...register("name")}
              />
              {errors.name ? <p className="text-xs text-error mt-1">{errors.name.message}</p> : null}
            </div>
            <div>
              <label className="label-text text-xs font-medium">Email *</label>
              <input
                type="email"
                className="input input-bordered w-full bg-base-100 mt-1"
                {...register("email")}
              />
              {errors.email ? (
                <p className="text-xs text-error mt-1">{errors.email.message}</p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text text-xs font-medium">Phone (optional)</label>
              <input
                type="tel"
                className="input input-bordered w-full bg-base-100 mt-1"
                {...register("phone")}
              />
            </div>
            <div>
              <label className="label-text text-xs font-medium">Subject</label>
              <input
                type="text"
                className="input input-bordered w-full bg-base-100 mt-1"
                {...register("subject")}
              />
            </div>
          </div>

          <div>
            <label className="label-text text-xs font-medium">Message *</label>
            <textarea
              rows={4}
              className="textarea textarea-bordered w-full bg-base-100 mt-1"
              {...register("message")}
            />
            {errors.message ? (
              <p className="text-xs text-error mt-1">{errors.message.message}</p>
            ) : null}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn btn-primary gap-2">
            <Send className="w-4 h-4" />
            {isSubmitting ? "Sending..." : "Send Message"}
          </button>
        </form>
      </div>
    </div>
  );
}
