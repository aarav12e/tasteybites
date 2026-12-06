"use client";

import {
  ArrowRight,
  BookOpen,
  Cookie,
  Flame,
  MessageCircle,
  ShoppingBag,
  Star,
  Truck,
  User as UserIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { QUICK_MENU_SNACKS } from "@/data/navigation";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

export function SandwichToggleButton({
  mobileOpen,
  onToggle,
}: {
  mobileOpen: boolean;
  onToggle: () => void;
}) {
  const topCrustRef = useRef<SVGRectElement>(null);
  const seedsRef = useRef<SVGGElement>(null);
  const fillingRef = useRef<SVGGElement>(null);
  const botCrustRef = useRef<SVGRectElement>(null);
  const interactedRef = useRef(false);

  useIsomorphicLayoutEffect(() => {
    const top = topCrustRef.current;
    const seeds = seedsRef.current;
    const filling = fillingRef.current;
    const bot = botCrustRef.current;
    if (!top || !filling || !bot) return;

    if (!interactedRef.current && !mobileOpen) return;
    interactedRef.current = true;

    const reduced = prefersReducedMotion();
    const dur = reduced ? 0 : 0.34;

    gsap.killTweensOf([top, seeds, filling, bot]);
    if (mobileOpen) {
      if (seeds) {
        gsap.to(seeds, {
          opacity: 0,
          y: -3,
          duration: reduced ? 0 : 0.16,
          ease: "power2.in",
        });
      }
      gsap.to(filling, {
        scaleX: 0,
        opacity: 0,
        rotation: 10,
        transformOrigin: "50% 50%",
        duration: reduced ? 0 : 0.2,
        ease: "power2.in",
      });
      gsap.to(top, {
        y: 7.1,
        scaleY: 0.65,
        rotation: 45,
        fill: "#B51E06",
        stroke: "#B51E06",
        transformOrigin: "50% 50%",
        duration: dur,
        ease: "back.out(1.75)",
      });
      gsap.to(bot, {
        y: -7.1,
        scaleY: 0.65,
        rotation: -45,
        fill: "#B51E06",
        stroke: "#B51E06",
        transformOrigin: "50% 50%",
        duration: dur,
        ease: "back.out(1.75)",
      });
    } else {
      gsap.to(top, {
        y: 0,
        scaleY: 1,
        rotation: 0,
        fill: "#F5C518",
        stroke: "#3B2416",
        transformOrigin: "50% 50%",
        duration: dur,
        ease: "back.out(1.7)",
      });
      gsap.to(bot, {
        y: 0,
        scaleY: 1,
        rotation: 0,
        fill: "#E9A21B",
        stroke: "#3B2416",
        transformOrigin: "50% 50%",
        duration: dur,
        ease: "back.out(1.7)",
      });
      gsap.to(filling, {
        scaleX: 1,
        opacity: 1,
        rotation: 0,
        transformOrigin: "50% 50%",
        duration: reduced ? 0 : 0.28,
        delay: reduced ? 0 : 0.08,
        ease: "back.out(1.6)",
      });
      if (seeds) {
        gsap.to(seeds, {
          opacity: 1,
          y: 0,
          duration: reduced ? 0 : 0.24,
          delay: reduced ? 0 : 0.12,
          ease: "power2.out",
        });
      }
    }
  }, [mobileOpen]);

  return (
    <button
      type="button"
      className={`lg:hidden shrink-0 w-9 h-9 rounded-xl border flex items-center justify-center transition-colors ${
        mobileOpen
          ? "bg-[#FFE7E2] border-[#B51E06]/35 shadow-sm"
          : "bg-[#F6E8D0]/85 border-[#E6CFA8] hover:bg-[#F6E8D0]"
      }`}
      onClick={onToggle}
      aria-label={mobileOpen ? "Close snack menu" : "Open snack menu"}
      aria-expanded={mobileOpen}
      aria-controls="mobile-sandwich-drawer"
    >
      <svg
        viewBox="0 0 28 28"
        className="w-6 h-6 pointer-events-none overflow-visible"
        aria-hidden="true"
      >
        <rect
          ref={topCrustRef}
          x="4"
          y="4.5"
          width="20"
          height="4.8"
          rx="2.4"
          fill="#F5C518"
          stroke="#3B2416"
          strokeWidth="1.4"
        />
        <g ref={seedsRef}>
          <circle cx="9.5" cy="6.9" r="0.8" fill="#FFF8EC" />
          <circle cx="14" cy="6.4" r="0.8" fill="#FFF8EC" />
          <circle cx="18.5" cy="6.9" r="0.8" fill="#FFF8EC" />
        </g>

        <g ref={fillingRef}>
          <rect x="4.8" y="12.5" width="18.4" height="3.2" rx="1.6" fill="#B51E06" />
          <path
            d="M3.5 13 C6.5 10.6 9.5 15.1 12.5 12.8 C15.5 10.6 18.5 15 21.5 12.8 C23 11.8 24.2 12.6 24.7 13.1"
            fill="none"
            stroke="#28593A"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </g>

        <rect
          ref={botCrustRef}
          x="4"
          y="18.7"
          width="20"
          height="4.8"
          rx="2.2"
          fill="#E9A21B"
          stroke="#3B2416"
          strokeWidth="1.4"
        />
      </svg>
    </button>
  );
}

export function MobileSnackDrawer({
  mobileOpen,
  renderMobileMenu,
  onUnmounted,
  onClose,
  pathname,
  authenticated,
}: {
  mobileOpen: boolean;
  renderMobileMenu: boolean;
  onUnmounted: () => void;
  onClose: () => void;
  pathname: string | null;
  authenticated: boolean;
}) {
  const menuRef = useRef<HTMLDivElement>(null);
  const accentRef = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    if (!renderMobileMenu) return;
    const panel = menuRef.current;
    const accent = accentRef.current;
    if (!panel) return;

    if (prefersReducedMotion()) {
      if (!mobileOpen) onUnmounted();
      return;
    }

    const ticketEl = panel.querySelector(".mobile-drawer-ticket");
    const snackTiles = panel.querySelectorAll(".mobile-food-card");
    const navItems = panel.querySelectorAll(".mobile-nav-item");
    const footerEl = panel.querySelector(".mobile-nav-footer");

    const tl = gsap.timeline();

    if (mobileOpen) {
      tl.fromTo(
        panel,
        { opacity: 0, y: -12, clipPath: "inset(0% 0% 100% 0%)" },
        { opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)", duration: 0.38, ease: "power3.out" },
        0
      );
      if (accent) {
        tl.fromTo(accent, { scaleX: 0 }, { scaleX: 1, duration: 0.36, ease: "power2.out" }, 0.05);
      }
      if (ticketEl) {
        tl.fromTo(
          ticketEl,
          { opacity: 0, y: -8, scale: 0.97 },
          { opacity: 1, y: 0, scale: 1, duration: 0.26, ease: "power2.out" },
          0.07
        );
      }
      if (snackTiles.length > 0) {
        tl.fromTo(
          snackTiles,
          { opacity: 0, y: 12, scale: 0.93 },
          { opacity: 1, y: 0, scale: 1, duration: 0.26, stagger: 0.04, ease: "back.out(1.4)" },
          0.11
        );
      }
      if (navItems.length > 0) {
        tl.fromTo(
          navItems,
          { opacity: 0, x: -14, y: 6 },
          { opacity: 1, x: 0, y: 0, duration: 0.24, stagger: 0.028, ease: "power2.out" },
          0.16
        );
      }
      if (footerEl) {
        tl.fromTo(
          footerEl,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.22, ease: "power2.out" },
          "-=0.12"
        );
      }
    } else {
      tl.eventCallback("onComplete", onUnmounted);
      if (footerEl) {
        tl.to(footerEl, { opacity: 0, y: -6, duration: 0.14, ease: "power2.in" }, 0);
      }
      if (navItems.length > 0) {
        tl.to(
          navItems,
          {
            opacity: 0,
            x: -10,
            y: -6,
            duration: 0.15,
            stagger: { each: 0.015, from: "end" },
            ease: "power2.in",
          },
          0
        );
      }
      if (snackTiles.length > 0) {
        tl.to(
          snackTiles,
          {
            opacity: 0,
            scale: 0.92,
            y: -8,
            duration: 0.16,
            stagger: { each: 0.02, from: "end" },
            ease: "power2.in",
          },
          0.03
        );
      }
      if (ticketEl) {
        tl.to(ticketEl, { opacity: 0, y: -8, duration: 0.15, ease: "power2.in" }, 0.05);
      }
      if (accent) {
        tl.to(accent, { scaleX: 0, duration: 0.18, ease: "power2.in" }, 0.06);
      }
      tl.to(
        panel,
        {
          opacity: 0,
          y: -12,
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 0.26,
          ease: "power3.inOut",
        },
        0.1
      );
    }

    return () => {
      tl.kill();
    };
  }, [mobileOpen, renderMobileMenu, onUnmounted]);

  if (!renderMobileMenu) return null;

  const courses = [
    {
      href: "/shop",
      label: "Full Snack Menu",
      sub: "Thekua, Pedakiya, Tilkut, Lai & more",
      badge: "8 Classics",
      icon: Cookie,
    },
    {
      href: "/blog",
      label: "Food Stories & Journal",
      sub: "Grandmother's recipes & heritage",
      icon: BookOpen,
    },
    {
      href: "/testimonials",
      label: "Customer Reviews",
      sub: "Verified tasters & snack ideas",
      icon: Star,
    },
    {
      href: "/about",
      label: "Our Kitchen Story",
      sub: "Pure desi ghee & cold-pressed oil",
      icon: Flame,
    },
    {
      href: "/order",
      label: "Track Your Parcel",
      sub: "Live dispatch & courier status",
      icon: Truck,
    },
    {
      href: "/account",
      label: authenticated ? "My Account & Addresses" : "Sign In / Profile",
      sub: "Saved mobile & express checkout",
      icon: UserIcon,
    },
    {
      href: "/cart",
      label: "View Snack Dabba (Cart)",
      sub: "Review items & apply coupons",
      icon: ShoppingBag,
    },
    {
      href: "/contact",
      label: "Contact Kitchen",
      sub: "Bulk festive gifting & enquiries",
      icon: MessageCircle,
    },
  ];

  return (
    <div
      id="mobile-sandwich-drawer"
      ref={menuRef}
      className="lg:hidden relative border-t border-[#E6CFA8] bg-[#FFF8EC] px-4 pt-3 pb-5 space-y-3 max-h-[78vh] overflow-y-auto overflow-x-hidden shadow-2xl rounded-b-3xl"
    >
      <div
        ref={accentRef}
        aria-hidden="true"
        className="h-1 w-full rounded-full bg-gradient-to-r from-[#B51E06] via-[#F5C518] to-[#28593A] origin-left"
      />

      <div className="mobile-drawer-ticket rounded-2xl bg-gradient-to-r from-[#3B2416] to-[#B51E06] text-[#FFF8EC] px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-sm">
        <div className="min-w-0">
          <p className="font-accent text-base text-[#F5C518] leading-none">
            Tasteiy Heritage Kitchen
          </p>
          <p className="text-[11px] text-[#FFF8EC]/85 truncate mt-0.5">
            Fresh small-batch snacks • Pure Desi Ghee
          </p>
        </div>
        <span className="badge badge-sm bg-[#F5C518] text-[#3B2416] border-none font-bold shrink-0">
          TASTEIY10
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {QUICK_MENU_SNACKS.map((snack) => (
          <Link
            key={snack.name}
            href={snack.href}
            onClick={onClose}
            className="mobile-food-card group flex items-center gap-2.5 p-2 rounded-2xl bg-[#F6E8D0]/85 border border-[#E6CFA8] hover:border-[#B51E06] transition-colors min-w-0"
          >
            <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-base-300 shrink-0 shadow-sm">
              <Image
                src={snack.img}
                alt={snack.name}
                fill
                sizes="40px"
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="min-w-0">
              <p className="font-heading font-bold text-xs text-[#3B2416] truncate group-hover:text-[#B51E06]">
                {snack.name}
              </p>
              <p className="text-[10px] text-[#3B2416]/70 truncate">{snack.tag}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="space-y-1.5 pt-1">
        {courses.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`mobile-nav-item group flex items-center justify-between py-2 px-3 rounded-xl border transition-colors ${
                isActive
                  ? "bg-[#F6E8D0] text-[#B51E06] border-[#B51E06]/35 font-semibold"
                  : "bg-white/60 border-[#E6CFA8]/60 text-neutral hover:bg-[#F6E8D0]/60"
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    isActive
                      ? "bg-[#B51E06] text-[#F5C518]"
                      : "bg-[#F6E8D0] text-[#B51E06] group-hover:bg-[#B51E06] group-hover:text-[#F5C518] transition-colors"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm leading-tight truncate">{item.label}</span>
                  <span className="block text-[10px] text-neutral/65 truncate">{item.sub}</span>
                </span>
              </span>
              <span className="flex items-center gap-1.5 shrink-0 ml-2">
                {item.badge ? (
                  <span className="badge badge-xs bg-[#F5C518] text-[#3B2416] border-none font-bold">
                    {item.badge}
                  </span>
                ) : null}
                <ArrowRight className="w-3.5 h-3.5 text-neutral/45 group-hover:text-[#B51E06] transition-colors" />
              </span>
            </Link>
          );
        })}
      </div>

      {!authenticated ? (
        <div className="mobile-nav-footer grid grid-cols-2 gap-2 pt-3 border-t border-dashed border-[#E6CFA8]">
          <a
            href="/api/auth/login?provider=google&returnTo=/account"
            onClick={onClose}
            className="btn btn-sm bg-[#F5C518] text-[#3B2416] border-none rounded-full"
          >
            Google Sign In
          </a>
          <a
            href="/api/auth/login?mode=signup&returnTo=/account"
            onClick={onClose}
            className="btn btn-sm bg-[#B51E06] text-white border-none rounded-full"
          >
            Sign Up
          </a>
        </div>
      ) : null}
    </div>
  );
}
