import type { StoreSettingsDTO } from "@tasteiy/shared";
import { Instagram, Mail, Phone, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { publicEnv } from "@/lib/env";

export function Footer({ settings }: { settings?: StoreSettingsDTO | null }) {
  const fssai = settings?.fssai || "10024042001234";
  const supportEmail = settings?.supportEmail || "namaste@tasteiy.com";
  const supportPhone = settings?.supportPhone || "+91 98765 43210";

  return (
    <footer className="bg-neutral text-neutral-content mt-16">
      <div className="max-w-7xl mx-auto px-4 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-primary text-primary-content font-heading font-bold text-xl flex items-center justify-center">
              T
            </span>
            <span className="font-heading text-2xl font-bold">{publicEnv.NEXT_PUBLIC_SITE_NAME}</span>
          </div>
          <p className="text-sm text-neutral-content/80 leading-relaxed">
            Small-batch handmade traditional Indian snacks crafted with cold-pressed oils, heirloom
            grains, and pure palm jaggery — zero preservatives.
          </p>
          <div className="inline-flex items-center gap-2 text-xs bg-base-100/10 px-3 py-1.5 rounded-lg">
            <ShieldCheck className="w-4 h-4 text-primary" />
            <span>FSSAI Lic. No: {fssai}</span>
          </div>
        </div>

        <div>
          <h3 className="font-heading text-lg text-primary mb-3">Explore</h3>
          <ul className="space-y-2 text-sm text-neutral-content/85">
            <li>
              <Link href="/shop" className="hover:text-primary transition-colors">
                Shop All Snacks
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-primary transition-colors">
                Food &amp; Heritage Blog
              </Link>
            </li>
            <li>
              <Link href="/testimonials" className="hover:text-primary transition-colors">
                Customer Reviews
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-primary transition-colors">
                About Our Kitchen
              </Link>
            </li>
            <li>
              <Link href="/order" className="hover:text-primary transition-colors">
                Track Your Order
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-heading text-lg text-primary mb-3">Policies</h3>
          <ul className="space-y-2 text-sm text-neutral-content/85">
            <li>
              <Link href="/policies/shipping" className="hover:text-primary transition-colors">
                Shipping Policy
              </Link>
            </li>
            <li>
              <Link href="/policies/refund" className="hover:text-primary transition-colors">
                Refund &amp; Return Policy
              </Link>
            </li>
            <li>
              <Link href="/policies/privacy" className="hover:text-primary transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/policies/terms" className="hover:text-primary transition-colors">
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="font-heading text-lg text-primary">Get in Touch</h3>
          <ul className="space-y-2 text-sm text-neutral-content/85">
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-primary" />
              <a href={`mailto:${supportEmail}`} className="hover:text-primary">
                {supportEmail}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-primary" />
              <span>{supportPhone}</span>
            </li>
            {settings?.socials?.instagram ? (
              <li className="flex items-center gap-2">
                <Instagram className="w-4 h-4 text-primary" />
                <a
                  href={settings.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary"
                >
                  @tasteiy
                </a>
              </li>
            ) : null}
          </ul>

          <div className="pt-2">
            <p className="text-xs text-neutral-content/70 mb-2">100% Secure Payments via Razorpay</p>
            <div className="flex flex-wrap gap-1.5 text-[11px] font-medium">
              <span className="px-2 py-1 rounded bg-base-100/10">UPI</span>
              <span className="px-2 py-1 rounded bg-base-100/10">Visa / RuPay</span>
              <span className="px-2 py-1 rounded bg-base-100/10">Mastercard</span>
              <span className="px-2 py-1 rounded bg-base-100/10">NetBanking</span>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-neutral-content/15 py-4 px-4 text-center text-xs text-neutral-content/70">
        © {new Date().getFullYear()} {publicEnv.NEXT_PUBLIC_SITE_NAME}. All rights reserved. Crafted
        with love in India.
      </div>
    </footer>
  );
}
