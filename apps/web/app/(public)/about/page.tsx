import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary";

export const metadata: Metadata = {
  title: "About Our Heritage Kitchen",
  description:
    "The story of Tasteiy — bringing grandmother-crafted Indian traditional snacks to modern homes without preservatives or palm oil.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
      <header className="text-center space-y-3">
        <p className="font-accent text-2xl text-secondary">Rooted in Tradition</p>
        <h1 className="text-4xl sm:text-5xl font-heading font-bold text-neutral">
          Our Story &amp; Kitchen Philosophy
        </h1>
        <p className="text-neutral/80 max-w-2xl mx-auto">
          Tasteiy was born out of a simple longing — snacks that taste like festive mornings in a
          grandmother&apos;s kitchen, made with honest oils, real jaggery, and unhurried hands.
        </p>
      </header>

      <div className="relative aspect-[16/9] rounded-box overflow-hidden bg-base-200 border border-base-300">
        <Image
          src={optimizeCloudinaryUrl(
            "https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg",
            1200
          )}
          alt="Tasteiy traditional snack preparation"
          fill
          sizes="(max-width: 1024px) 100vw, 1000px"
          className="object-cover"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            title: "Cold-Pressed Oils Only",
            body: "We never use refined palm oil or reused frying oil. Every savoury batch is cooked in fresh wood-pressed groundnut oil or pure A2 ghee.",
          },
          {
            title: "Heirloom Sweeteners",
            body: "Our sweets rely on Udangudi Karupatti (palm jaggery) and unrefined cane sugar rather than bleached white sugar or artificial syrups.",
          },
          {
            title: "Zero Preservatives",
            body: "Packed fresh to order in food-safe airtight pouches and jars so crunch stays natural.",
          },
        ].map((card) => (
          <div
            key={card.title}
            className="bg-base-200 border border-base-300 rounded-box p-6 space-y-2"
          >
            <h2 className="font-heading text-xl font-bold text-neutral">{card.title}</h2>
            <p className="text-sm text-neutral/85 leading-relaxed">{card.body}</p>
          </div>
        ))}
      </div>

      <div className="text-center pt-4">
        <Link href="/shop" className="btn btn-primary btn-lg">
          Explore Our Snacks
        </Link>
      </div>
    </div>
  );
}
