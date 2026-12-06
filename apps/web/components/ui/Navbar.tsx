"use client";

import type { StoreSettingsDTO } from "@tasteiy/shared";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useCartStore } from "@/lib/cart-store";
import { publicEnv } from "@/lib/env";

export function Navbar({ settings }: { settings?: StoreSettingsDTO | null }) {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const [mounted, setMounted] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  const totalCount = mounted ? items.reduce((acc, i) => acc + i.qty, 0) : 0;

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(`/shop?search=${encodeURIComponent(trimmed)}`);
  };

  const announcementText =
    settings?.announcement?.enabled === false
      ? null
      : settings?.announcement?.text ||
        `Free Pan-India Delivery above ₹${settings?.freeShippingAbove ?? 799} • Fresh Handmade Batches Daily`;

  return (
    <header className="sticky top-0 z-30">
      {announcementText ? (
        <div className="bg-secondary text-secondary-content text-xs sm:text-sm py-2 px-4 text-center font-medium">
          <Link href={settings?.announcement?.link || "/shop"} className="hover:underline">
            {announcementText}
          </Link>
        </div>
      ) : null}

      <nav
        aria-label="Main Navigation"
        className="bg-base-100/95 backdrop-blur border-b border-base-300"
      >
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="btn btn-ghost btn-sm lg:hidden"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link href="/" className="flex items-center gap-2 group">
              <span className="w-9 h-9 rounded-xl bg-primary text-primary-content font-heading font-bold text-xl flex items-center justify-center shadow-sm">
                T
              </span>
              <div className="leading-tight">
                <span className="font-heading text-2xl font-bold text-neutral tracking-tight">
                  {publicEnv.NEXT_PUBLIC_SITE_NAME}
                </span>
                <span className="hidden sm:block font-accent text-sm text-secondary -mt-1">
                  Warm Heritage Kitchen
                </span>
              </div>
            </Link>
          </div>

          <ul className="hidden lg:flex items-center gap-6 font-medium text-sm text-neutral">
            <li>
              <Link href="/shop" className="hover:text-secondary transition-colors">
                Shop
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-secondary transition-colors">
                Blog
              </Link>
            </li>
            <li>
              <Link href="/testimonials" className="hover:text-secondary transition-colors">
                Reviews
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-secondary transition-colors">
                About
              </Link>
            </li>
            <li>
              <Link href="/order" className="hover:text-secondary transition-colors">
                Track Order
              </Link>
            </li>
          </ul>

          <div className="flex items-center gap-2">
            <form onSubmit={handleSearch} className="hidden md:flex items-center relative">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search murukku, chikki..."
                aria-label="Search snacks"
                className="input input-sm input-bordered bg-base-200 border-base-300 w-48 lg:w-56 pr-8 focus:outline-primary"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="absolute right-2 text-neutral/70 hover:text-secondary"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search"
              className="btn btn-ghost btn-sm btn-circle md:hidden"
            >
              <Search className="w-5 h-5" />
            </button>

            <Link
              href="/cart"
              aria-label={`Shopping cart with ${totalCount} items`}
              className="btn btn-primary btn-sm gap-2 relative"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="badge badge-sm bg-neutral text-neutral-content border-none">
                {totalCount}
              </span>
            </Link>
          </div>
        </div>

        {searchOpen ? (
          <div className="md:hidden px-4 pb-3 border-t border-base-300 bg-base-100">
            <form onSubmit={handleSearch} className="flex gap-2 pt-3">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search snacks..."
                className="input input-sm input-bordered flex-1 bg-base-200"
              />
              <button type="submit" className="btn btn-sm btn-primary">
                Go
              </button>
            </form>
          </div>
        ) : null}

        {mobileOpen ? (
          <div className="lg:hidden border-t border-base-300 bg-base-100 px-4 py-4 space-y-2">
            {[
              { href: "/shop", label: "Shop All Snacks" },
              { href: "/blog", label: "Heritage Food Blog" },
              { href: "/testimonials", label: "Customer Reviews" },
              { href: "/about", label: "Our Story" },
              { href: "/order", label: "Track Order" },
              { href: "/contact", label: "Contact Us" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block py-2 px-3 rounded-lg hover:bg-base-200 font-medium text-neutral"
              >
                {item.label}
              </Link>
            ))}
          </div>
        ) : null}
      </nav>
    </header>
  );
}
