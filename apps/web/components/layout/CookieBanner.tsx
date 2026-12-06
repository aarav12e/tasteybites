"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const STORAGE_KEY = "tasteiy_cookie_consent";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) {
        setVisible(true);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  if (!visible) return null;

  const accept = (level: "all" | "essential") => {
    try {
      localStorage.setItem(STORAGE_KEY, level);
    } catch {
      // Ignore storage restrictions
    }
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed bottom-20 md:bottom-4 left-4 right-4 md:right-auto md:max-w-md z-40 bg-neutral text-neutral-content p-4 rounded-box shadow-xl border border-primary/30"
    >
      <p className="text-xs leading-relaxed">
        We use essential cookies to keep your cart and checkout secure, and optional analytics to
        improve our recipes &amp; storefront. Read our{" "}
        <Link href="/policies/privacy" className="underline text-primary">
          Privacy Policy
        </Link>
        .
      </p>
      <div className="mt-3 flex gap-2 justify-end">
        <button
          type="button"
          onClick={() => accept("essential")}
          className="btn btn-xs btn-ghost text-neutral-content"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => accept("all")}
          className="btn btn-xs btn-primary text-primary-content"
        >
          Accept All
        </button>
      </div>
    </div>
  );
}
