import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: "Delivery timelines, pincode serviceability, and shipping charges across India.",
  alternates: { canonical: "/policies/shipping" },
};

export default function ShippingPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12 prose prose-headings:font-heading prose-headings:text-neutral">
      <h1>Shipping Policy</h1>
      <p>
        We ship fresh batches across India through trusted express courier partners.
      </p>
      <h2>Dispatch &amp; Delivery Timelines</h2>
      <ul>
        <li>Orders placed before 2:00 PM IST are usually packed and dispatched within 24 hours.</li>
        <li>Metro cities: 2–4 business days. Rest of India: 4–6 business days.</li>
        <li>
          You can check pincode serviceability during checkout and track your parcel anytime on our
          Order Tracking page.
        </li>
      </ul>
      <h2>Shipping Charges</h2>
      <p>
        Enjoy free shipping above the threshold displayed on our storefront banner. Orders below
        that threshold carry a flat shipping fee shown clearly before payment.
      </p>
    </div>
  );
}
