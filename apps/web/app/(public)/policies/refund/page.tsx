import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Refund & Return Policy",
  description: "Tasteiy refund, replacement, and cancellation rules for traditional food orders.",
  alternates: { canonical: "/policies/refund" },
};

export default function RefundPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12 prose prose-headings:font-heading prose-headings:text-neutral">
      <h1>Refund &amp; Return Policy</h1>
      <p>
        Because our snacks are fresh, preservative-free food items, opened or consumed food packs
        cannot be returned. However, your satisfaction matters deeply to us.
      </p>
      <h2>Damaged, Wrong, or Spoiled Items</h2>
      <p>
        If your parcel arrives damaged, tampered with, or contains an incorrect item, please email
        namaste@tasteiy.com or WhatsApp us within <strong>48 hours of delivery</strong> with your
        order number and photos of the package. We will issue a free replacement or full refund.
      </p>
      <h2>Refund Processing</h2>
      <p>
        Approved refunds are initiated back to your original Razorpay payment method within 2
        business days and typically reflect within 5–7 working days depending on your bank.
      </p>
    </div>
  );
}
