"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function TrackOrderLandingPage() {
  const router = useRouter();
  const [orderNumber, setOrderNumber] = useState("");
  const [contact, setContact] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim() || !contact.trim()) return;
    router.push(
      `/order/${encodeURIComponent(orderNumber.trim().toUpperCase())}?contact=${encodeURIComponent(
        contact.trim()
      )}`
    );
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-14 space-y-6">
      <div className="text-center space-y-2">
        <p className="font-accent text-2xl text-secondary">Freshness on the Way</p>
        <h1 className="text-3xl sm:text-4xl font-heading font-bold text-neutral">
          Track Your Order
        </h1>
        <p className="text-sm text-neutral/80">
          Enter your Tasteiy order number and the email or phone number used at checkout.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-base-200 border border-base-300 rounded-box p-6 space-y-4"
      >
        <div>
          <label className="label-text text-xs font-medium">Order Number *</label>
          <input
            type="text"
            required
            placeholder="e.g. TST-20261206-A1B2"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            className="input input-bordered w-full bg-base-100 mt-1 uppercase"
          />
        </div>
        <div>
          <label className="label-text text-xs font-medium">Email or Phone Number *</label>
          <input
            type="text"
            required
            placeholder="you@example.com or 9876543210"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            className="input input-bordered w-full bg-base-100 mt-1"
          />
        </div>
        <button type="submit" className="btn btn-primary w-full gap-2">
          <Search className="w-4 h-4" /> Track Order Status
        </button>
      </form>
    </div>
  );
}
