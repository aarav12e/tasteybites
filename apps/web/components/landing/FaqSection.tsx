"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { JsonLd } from "@/components/seo/JsonLd";

const FAQS = [
  {
    q: "Are your Thekua, Pedakiya, Malpua, and Pua cooked in pure desi ghee?",
    a: "Yes! Our Thekua, Pedakiya, Malpua, and Pua are prepared in small batches using pure desi ghee and stone-ground flours, while our Nimki and Sev are fried in fresh cold-pressed groundnut oil with zero preservatives.",
  },
  {
    q: "How long do Thekua, Tilkut, Lai, Nimki, and Sev stay fresh?",
    a: "Thekua, Tilkut, Lai, Nimki, and Besan Sev stay fresh and crisp for 25–30 days in airtight containers. Khoya-stuffed Pedakiya lasts up to 15 days, and freshly made Malpua & Pua are best enjoyed within 5–7 days refrigerated.",
  },
  {
    q: "How do you pack fragile snacks like Pedakiya, Tilkut, and Nimki for shipping?",
    a: "Every order is sealed in food-grade moisture-proof inner pouches inside cushioned rigid boxes so crisp Nimki, flaky Pedakiya, and stamped Thekua arrive intact across India.",
  },
  {
    q: "Can I save my delivery address and phone number for faster repeat orders?",
    a: "Yes! Sign in with Google on the Account page to save your mobile number and multiple delivery addresses, or order anytime with fast guest checkout via Razorpay UPI, cards, or wallets.",
  },
];

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <section className="space-y-6">
      <JsonLd data={faqSchema} />
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <p className="font-accent text-2xl text-secondary">Good to Know</p>
        <h2 className="font-heading text-3xl font-bold text-neutral">
          Frequently Asked Questions
        </h2>
      </div>

      <div className="max-w-3xl mx-auto space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={item.q}
              className={`rounded-2xl border transition-colors ${
                isOpen
                  ? "bg-base-200 border-primary/70 shadow-sm"
                  : "bg-base-200/70 border-base-300 hover:border-neutral/30"
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
              >
                <span className="font-heading text-lg font-semibold text-neutral">{item.q}</span>
                <ChevronDown
                  className={`w-5 h-5 text-secondary shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isOpen ? (
                <div className="px-5 pb-4 text-sm text-neutral/85 leading-relaxed animate-fade-up">
                  {item.a}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
