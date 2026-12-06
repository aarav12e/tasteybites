import { JsonLd } from "@/components/ui/JsonLd";

const FAQS = [
  {
    q: "Are Tasteiy snacks made without preservatives or palm oil?",
    a: "Yes! Every batch is prepared with cold-pressed groundnut oil or pure A2 cow ghee, with zero artificial preservatives, colours, or palm oil.",
  },
  {
    q: "How long do the snacks stay fresh and crunchy?",
    a: "Our savouries stay crisp for 25–30 days and jaggery chikkis for up to 45 days when kept in an airtight container away from moisture.",
  },
  {
    q: "How soon do you ship across India?",
    a: "Orders are freshly packed within 24 hours and delivered across India in 3–5 business days via trusted courier partners.",
  },
  {
    q: "Can I order without creating an account?",
    a: "Yes! Tasteiy supports fast guest checkout. Simply add snacks to your cart, enter your delivery address, and pay securely via Razorpay UPI, cards, or wallets.",
  },
];

export function FaqSection() {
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
        {FAQS.map((item, idx) => (
          <div
            key={item.q}
            className="collapse collapse-plus bg-base-200 border border-base-300 rounded-box"
          >
            <input type="radio" name="tasteiy-faq" defaultChecked={idx === 0} />
            <div className="collapse-title font-heading text-lg font-semibold text-neutral">
              {item.q}
            </div>
            <div className="collapse-content text-sm text-neutral/85 leading-relaxed">
              <p>{item.a}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
