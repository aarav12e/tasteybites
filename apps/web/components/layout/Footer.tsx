"use client";

import type { StoreSettingsDTO } from "@tasteiy/shared";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Copy,
  Instagram,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  FOOTER_EXPLORE_LINKS,
  FOOTER_POLICY_LINKS,
  FOOTER_RIBBON_ITEMS,
} from "@/data/navigation";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { publicEnv } from "@/lib/env";
import { gsap, prefersReducedMotion, ScrollTrigger } from "@/lib/gsap";
import { notify } from "@/lib/notify";

const AMBIENT_ORBS: {
  top: string;
  left?: string;
  right?: string;
  size: string;
  cls: string;
}[] = [
  { top: "14%", left: "6%", size: "w-3 h-3", cls: "rounded-full bg-[#F5C518]/45" },
  { top: "28%", left: "28%", size: "w-4 h-4", cls: "rounded-md rotate-45 border border-[#F5C518]/35" },
  { top: "58%", left: "12%", size: "w-2.5 h-2.5", cls: "rounded-full bg-[#E9A21B]/40" },
  { top: "20%", right: "10%", size: "w-5 h-5", cls: "rounded-full border border-[#FFF8EC]/20" },
  { top: "52%", right: "22%", size: "w-3 h-3", cls: "rounded-sm rotate-12 bg-[#B51E06]/60" },
  { top: "74%", right: "8%", size: "w-2.5 h-2.5", cls: "rounded-full bg-[#F5C518]/40" },
];

export function Footer({ settings }: { settings?: StoreSettingsDTO | null }) {
  const pathname = usePathname();
  const footerRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const wordmarkWrapRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<HTMLButtonElement>(null);
  const stampSpinsRef = useRef(0);

  const [copiedCode, setCopiedCode] = useState(false);

  const fssai = settings?.fssai || "10024042001234";
  const supportEmail = settings?.supportEmail || "namaste@tasteiy.com";
  const supportPhone = settings?.supportPhone || "+91 98765 43210";
  const brandName = (publicEnv.NEXT_PUBLIC_SITE_NAME || "Tasteiy").toUpperCase();
  const brandLetters = brandName.split("");
  const currentYear = new Date().getFullYear();

  useIsomorphicLayoutEffect(() => {
    const footerEl = footerRef.current;
    const glowEl = glowRef.current;
    const wordmarkWrapEl = wordmarkWrapRef.current;
    const wordmarkEl = wordmarkRef.current;
    if (!footerEl || prefersReducedMotion()) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 768px)",
        isMobile: "(max-width: 767px)",
      },
      (context) => {
        const isDesktop = Boolean(context.conditions?.isDesktop);

        gsap.from(".footer-reveal-col", {
          y: isDesktop ? 22 : 12,
          opacity: 0,
          duration: isDesktop ? 0.6 : 0.45,
          stagger: isDesktop ? 0.08 : 0.05,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: footerEl,
            start: isDesktop ? "top 86%" : "top 94%",
            once: true,
          },
        });

        if (!isDesktop) return;

        gsap.utils.toArray<HTMLElement>(".footer-float-orb").forEach((el, idx) => {
          gsap.to(el, {
            y: idx % 2 === 0 ? -14 : 14,
            x: idx % 3 === 0 ? 10 : -10,
            rotation: idx % 2 === 0 ? 28 : -28,
            duration: 3.2 + (idx % 3) * 0.7,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: idx * 0.2,
          });
        });

        if (wordmarkEl && wordmarkWrapEl) {
          gsap.fromTo(
            wordmarkEl,
            { y: 18, opacity: 0.6 },
            {
              y: -8,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: wordmarkWrapEl,
                start: "top bottom",
                end: "bottom bottom",
                scrub: 0.6,
              },
            }
          );
        }
      }
    );

    let cleanupMouse = () => {};
    if (window.matchMedia("(pointer: fine) and (min-width: 768px)").matches && glowEl) {
      const glowX = gsap.quickTo(glowEl, "x", { duration: 0.45, ease: "power2.out" });
      const glowY = gsap.quickTo(glowEl, "y", { duration: 0.45, ease: "power2.out" });

      const onMove = (e: MouseEvent) => {
        const rect = footerEl.getBoundingClientRect();
        glowX((e.clientX - rect.left - rect.width / 2) * 0.65);
        glowY((e.clientY - rect.top - rect.height / 2) * 0.55);
      };

      const onLeave = () => {
        glowX(0);
        glowY(0);
      };

      footerEl.addEventListener("mousemove", onMove);
      footerEl.addEventListener("mouseleave", onLeave);
      cleanupMouse = () => {
        footerEl.removeEventListener("mousemove", onMove);
        footerEl.removeEventListener("mouseleave", onLeave);
      };
    }

    return () => {
      cleanupMouse();
      mm.revert();
    };
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 150);
    return () => window.clearTimeout(id);
  }, [pathname]);

  const handleCopyCoupon = async () => {
    try {
      await navigator.clipboard.writeText("TASTEIY10");
      setCopiedCode(true);
      notify.success("Copied TASTEIY10 — 10% OFF at checkout!");
      window.setTimeout(() => setCopiedCode(false), 2200);
    } catch {
      notify.info("Use code TASTEIY10 at checkout for 10% off");
    }
  };

  const handleStampClick = () => {
    const startRot = stampSpinsRef.current * 360;
    stampSpinsRef.current += 1;
    if (stampRef.current && !prefersReducedMotion()) {
      gsap.fromTo(
        stampRef.current,
        { scale: 0.9, rotate: startRot },
        {
          scale: 1,
          rotate: stampSpinsRef.current * 360,
          duration: 0.55,
          ease: "back.out(1.7)",
          overwrite: true,
        }
      );
    }
  };

  const handleLetterPulse = (el: HTMLSpanElement) => {
    if (prefersReducedMotion()) return;
    gsap.fromTo(
      el,
      { y: 0, scale: 1, rotate: 0 },
      {
        y: -10,
        scale: 1.08,
        rotate: -3,
        duration: 0.22,
        yoyo: true,
        repeat: 1,
        ease: "power2.out",
        overwrite: true,
      }
    );
  };

  return (
    <footer
      ref={footerRef}
      className="relative bg-[#3B2416] text-[#FFF8EC] mt-12 sm:mt-16 w-full max-w-full overflow-hidden"
    >
      <div className="w-full overflow-hidden leading-none bg-base-100 relative z-20" aria-hidden="true">
        <svg viewBox="0 0 1440 34" preserveAspectRatio="none" className="block w-full h-4 sm:h-7">
          <path
            d="M0,12 C120,28 240,2 360,18 C480,32 600,6 720,18 C840,30 960,4 1080,18 C1200,30 1320,8 1440,16 L1440,34 L0,34 Z"
            fill="#F5C518"
          />
          <path
            d="M0,20 C140,8 280,30 420,18 C560,6 700,28 840,18 C980,8 1120,30 1260,18 C1340,12 1400,20 1440,22 L1440,34 L0,34 Z"
            fill="#3B2416"
          />
        </svg>
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        <div
          ref={glowRef}
          className="hidden md:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full bg-[#F5C518]/10 blur-3xl will-change-transform"
        />
        <div className="hidden md:block absolute -left-24 bottom-0 w-72 h-72 rounded-full bg-[#B51E06]/25 blur-3xl" />
        <div className="hidden md:block absolute -right-24 top-24 w-72 h-72 rounded-full bg-[#28593A]/25 blur-3xl" />

        {AMBIENT_ORBS.map((orb, idx) => (
          <span
            key={idx}
            style={{ top: orb.top, left: orb.left, right: orb.right }}
            className={`footer-float-orb hidden md:block absolute ${orb.size} ${orb.cls} will-change-transform`}
          />
        ))}
      </div>

      <div className="relative z-10 w-full max-w-full bg-[#B51E06] text-[#FFF8EC] border-b border-black/20 py-2 overflow-hidden">
        <div className="animate-marquee flex items-center gap-6 sm:gap-10">
          {[...FOOTER_RIBBON_ITEMS, ...FOOTER_RIBBON_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-3 text-[11px] sm:text-xs font-bold tracking-wider uppercase whitespace-nowrap"
            >
              <span>{item}</span>
              <Sparkles className="w-3.5 h-3.5 text-[#F5C518] shrink-0" />
            </span>
          ))}
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 pt-9 pb-6 sm:pt-14 sm:pb-8 space-y-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          <div className="footer-reveal-col space-y-3.5 min-w-0">
            <div className="flex items-center gap-2.5">
              <button
                ref={stampRef}
                type="button"
                onClick={handleStampClick}
                title="Tap to spin the Tasteiy kitchen stamp"
                aria-label="Rotate Tasteiy kitchen stamp"
                className="w-10 h-10 rounded-xl bg-[#F5C518] text-[#3B2416] font-heading font-extrabold text-xl flex items-center justify-center shadow-md hover:brightness-95 transition-[filter] cursor-pointer shrink-0"
              >
                T
              </button>
              <span className="font-heading text-2xl font-bold tracking-tight">
                {publicEnv.NEXT_PUBLIC_SITE_NAME}
              </span>
            </div>
            <p className="text-sm text-[#FFF8EC]/80 leading-relaxed">
              Small-batch handmade Thekua, Pedakiya, Tilkut, Lai, Malpua, Pua, Nimki, and Besan Sev
              — crafted with pure desi ghee, organic jaggery &amp; zero preservatives.
            </p>
            <div className="inline-flex items-center gap-2 text-xs bg-white/10 border border-white/10 px-3 py-1.5 rounded-lg">
              <ShieldCheck className="w-4 h-4 text-[#F5C518] shrink-0" />
              <span>FSSAI Lic. No: {fssai}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopyCoupon}
                className="btn btn-xs h-8 rounded-full bg-[#F5C518] hover:bg-[#e5b612] text-[#3B2416] border-none font-bold gap-1.5 px-3 shadow-sm"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? "Copied TASTEIY10!" : "Code: TASTEIY10"}</span>
              </button>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                aria-label="Back to top"
                className="btn btn-xs h-8 rounded-full bg-white/10 hover:bg-[#F5C518] text-[#FFF8EC] hover:text-[#3B2416] border border-white/20 gap-1 px-3 transition-colors"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span>Top</span>
              </button>
            </div>
          </div>

          <div className="footer-reveal-col min-w-0">
            <h3 className="font-heading text-lg text-[#F5C518] mb-3">Explore</h3>
            <ul className="space-y-2 text-sm text-[#FFF8EC]/85">
              {FOOTER_EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 hover:text-[#F5C518] transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-[opacity,transform] duration-200 text-[#F5C518]" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-reveal-col min-w-0">
            <h3 className="font-heading text-lg text-[#F5C518] mb-3">Policies</h3>
            <ul className="space-y-2 text-sm text-[#FFF8EC]/85">
              {FOOTER_POLICY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 hover:text-[#F5C518] transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-[opacity,transform] duration-200 text-[#F5C518]" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-reveal-col space-y-3 min-w-0">
            <h3 className="font-heading text-lg text-[#F5C518]">Get in Touch</h3>
            <ul className="space-y-2 text-sm text-[#FFF8EC]/85">
              <li className="flex items-center gap-2 min-w-0">
                <Mail className="w-4 h-4 text-[#F5C518] shrink-0" />
                <a href={`mailto:${supportEmail}`} className="hover:text-[#F5C518] break-all transition-colors">
                  {supportEmail}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#F5C518] shrink-0" />
                <span>{supportPhone}</span>
              </li>
              {settings?.socials?.instagram ? (
                <li className="flex items-center gap-2">
                  <Instagram className="w-4 h-4 text-[#F5C518] shrink-0" />
                  <a
                    href={settings.socials.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#F5C518] transition-colors"
                  >
                    @tasteiy
                  </a>
                </li>
              ) : null}
            </ul>

            <div className="pt-2">
              <p className="text-xs text-[#FFF8EC]/70 mb-2">100% Secure Payments via Razorpay</p>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-medium">
                {["UPI", "Visa / RuPay", "Mastercard", "NetBanking"].map((badge) => (
                  <span
                    key={badge}
                    className="px-2.5 py-1 rounded-md bg-white/10 border border-white/10 hover:border-[#F5C518]/50 hover:text-[#F5C518] transition-colors"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div
          ref={wordmarkWrapRef}
          className="pt-4 border-t border-[#FFF8EC]/12 text-center select-none overflow-hidden"
        >
          <p className="font-accent text-lg sm:text-xl text-[#F5C518]/90 mb-1">
            Crafted Fresh • Packed with Tradition
          </p>
          <div
            ref={wordmarkRef}
            aria-label={brandName}
            className="flex items-center justify-center gap-1 sm:gap-3 leading-none py-1"
          >
            {brandLetters.map((char, idx) => (
              <span
                key={`${char}-${idx}`}
                aria-hidden="true"
                onMouseEnter={(e) => handleLetterPulse(e.currentTarget)}
                onClick={(e) => handleLetterPulse(e.currentTarget)}
                className="font-heading font-black text-[clamp(2.75rem,13vw,8.5rem)] tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-[#FFF8EC]/25 via-[#F5C518]/35 to-[#B51E06]/30 hover:from-[#F5C518] hover:to-[#FFF8EC] cursor-pointer transition-colors duration-200 inline-block"
              >
                {char}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="relative z-10 border-t border-[#FFF8EC]/15 py-4 px-4 text-center text-xs text-[#FFF8EC]/70">
        © {currentYear} {publicEnv.NEXT_PUBLIC_SITE_NAME}. All rights reserved. Crafted with love in
        India.
      </div>
    </footer>
  );
}
