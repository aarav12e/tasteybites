import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Tasteiy collects, protects, and uses customer order and contact information.",
  alternates: { canonical: "/policies/privacy" },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12 prose prose-headings:font-heading prose-headings:text-neutral">
      <h1>Privacy Policy</h1>
      <p>
        Tasteiy respects your privacy. We collect only the details needed to prepare, ship, and
        support your snack orders — such as your name, email address, phone number, and shipping
        address.
      </p>
      <h2>Payment Security</h2>
      <p>
        All online payments are processed securely through Razorpay. Tasteiy never stores your card
        numbers, UPI PINs, or banking credentials on our servers.
      </p>
      <h2>Cookies &amp; Analytics</h2>
      <p>
        Essential storage keeps your shopping cart active. Optional analytics cookies help us improve
        site speed and product selection. You may contact us anytime at namaste@tasteiy.com to
        request deletion of your contact records.
      </p>
    </div>
  );
}
