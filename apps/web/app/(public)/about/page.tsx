import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Our Heritage Snack Kitchen",
  description:
    "The story of Tasteiy — crafting authentic Bihari & North Indian snacks: Thekua, Pedakiya, Tilkut, Lai, Malpua, Pua, Nimki, and Besan Sev.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-12">
      <header className="text-center space-y-3">
        <p className="font-accent text-2xl text-secondary">Rooted in Authentic Craft</p>
        <h1 className="text-4xl sm:text-5xl font-heading font-bold text-neutral">
          Our Kitchen &amp; Heritage Recipes
        </h1>
        <p className="text-neutral/80 max-w-2xl mx-auto">
          Tasteiy brings home-style festive and everyday favourites — wooden-stamped Thekua,
          khoya-stuffed Pedakiya, Gaya Tilkut, Murmura Lai, Malpua, Pua, Nimki, and Besan Sev —
          made honestly in small batches.
        </p>
      </header>

      <div className="relative aspect-[16/9] rounded-3xl overflow-hidden bg-base-200 border border-base-300 shadow-md">
        <Image
          src="/images/heritage-spread.jpg"
          alt="Handcrafted Thekua, Pedakiya, Tilkut, Lai, Malpua, and Nimki in brass platters"
          fill
          sizes="(max-width: 1024px) 100vw, 1000px"
          className="object-cover"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            title: "Pure Desi Ghee & Cold-Pressed Oil",
            body: "Our Thekua, Pedakiya, Malpua, and Pua are made with pure desi ghee, while Nimki and Sev are fried fresh in cold-pressed groundnut oil.",
          },
          {
            title: "Real Jaggery & Hand-Pounded Til",
            body: "We sweeten Thekua, Tilkut, Lai, and Pua with organic sugarcane jaggery and roast white sesame seeds fresh before pounding.",
          },
          {
            title: "Zero Preservatives, Packed Fresh",
            body: "Every batch is cooled naturally and sealed in moisture-safe airtight boxes so homemade crunch reaches your family intact.",
          },
        ].map((card) => (
          <div
            key={card.title}
            className="bg-base-200 border border-base-300 rounded-2xl p-6 space-y-2"
          >
            <h2 className="font-heading text-xl font-bold text-neutral">{card.title}</h2>
            <p className="text-sm text-neutral/85 leading-relaxed">{card.body}</p>
          </div>
        ))}
      </div>

      <div className="text-center pt-4">
        <Link href="/shop" className="btn btn-primary btn-lg rounded-full px-8">
          Explore Thekua, Pedakiya &amp; More
        </Link>
      </div>
    </div>
  );
}
