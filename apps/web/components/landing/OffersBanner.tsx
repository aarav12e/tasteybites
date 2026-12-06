"use client";

import { Check, Copy, Gift } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { notify } from "@/lib/notify";

export function OffersBanner({ freeShippingAbove }: { freeShippingAbove: number }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText("TASTEIY10");
      setCopied(true);
      notify.success("Copied coupon TASTEIY10!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      notify.info("Use code TASTEIY10 at checkout");
    }
  };

  return (
    <section className="bg-gradient-to-br from-secondary to-secondary/90 text-secondary-content rounded-3xl p-5 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 sm:gap-6 shadow-md">
      <div className="space-y-2.5 min-w-0">
        <div className="inline-flex items-center gap-2 text-xs uppercase tracking-wider bg-black/15 px-3 py-1 rounded-full">
          <Gift className="w-4 h-4 shrink-0" /> Festive &amp; First-Order Offer
        </div>
        <h2 className="font-heading text-2xl sm:text-3xl font-bold">
          Enjoy 10% OFF on Thekua, Pedakiya, Tilkut &amp; More
        </h2>
        <div className="flex flex-wrap items-center gap-2 text-secondary-content/95 text-sm">
          <span>Apply code</span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 bg-primary text-primary-content font-bold px-2.5 py-1 rounded-lg hover:brightness-95 transition"
          >
            <span>TASTEIY10</span>
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <span>on orders above ₹299, plus free delivery above ₹{freeShippingAbove}.</span>
        </div>
      </div>

      <Link href="/shop" className="btn btn-primary btn-md sm:btn-lg rounded-full px-7 w-full md:w-auto shrink-0 shadow-sm">
        Shop Snacks &amp; Save
      </Link>
    </section>
  );
}
