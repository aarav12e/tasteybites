import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms of service governing orders, pricing, and usage of Tasteiy.com.",
  alternates: { canonical: "/policies/terms" },
};

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12 prose prose-headings:font-heading prose-headings:text-neutral">
      <h1>Terms &amp; Conditions</h1>
      <p>
        By placing an order on Tasteiy.com, you agree to provide accurate delivery information and
        comply with these terms.
      </p>
      <h2>Pricing &amp; Availability</h2>
      <p>
        All prices are listed in Indian Rupees (INR). Because our snacks are crafted in small
        batches, availability may vary seasonally. Orders are confirmed only after successful
        payment verification.
      </p>
      <h2>Food Allergies</h2>
      <p>
        Our kitchen handles peanuts, tree nuts, sesame, dairy (A2 ghee/butter), and wheat/gram
        flours. Please review each product&apos;s ingredient list carefully before ordering.
      </p>
    </div>
  );
}
