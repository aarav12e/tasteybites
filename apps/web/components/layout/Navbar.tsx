"use client";

import type { StoreSettingsDTO } from "@tasteiy/shared";
import { Search, ShoppingBag, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { DESKTOP_NAV_LINKS } from "@/data/navigation";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { useMounted } from "@/hooks/useMounted";
import { publicEnv } from "@/lib/env";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useCartStore } from "@/stores/cart-store";
import { AccountMenu } from "./AccountMenu";
import { MobileSnackDrawer, SandwichToggleButton } from "./MobileSnackDrawer";
import { NavbarSearch } from "./NavbarSearch";

export function Navbar({ settings }: { settings?: StoreSettingsDTO | null }) {
  const pathname = usePathname();
  const mounted = useMounted();
  const items = useCartStore((s) => s.items);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const { authenticated, user, profile } = useCurrentUser();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [renderMobileMenu, setRenderMobileMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [badgeKey, setBadgeKey] = useState(0);

  const headerRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const prevCountRef = useRef(0);

  const openMobileMenu = useCallback(() => {
    setSearchOpen(false);
    setRenderMobileMenu(true);
    setMobileOpen(true);
  }, []);

  const closeMobileMenu = useCallback(() => {
    setMobileOpen(false);
  }, []);

  const handleDrawerUnmounted = useCallback(() => {
    setRenderMobileMenu(false);
  }, []);

  const toggleMobileMenu = useCallback(() => {
    if (mobileOpen) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  }, [mobileOpen, closeMobileMenu, openMobileMenu]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const totalCount = mounted ? items.reduce((acc, i) => acc + i.qty, 0) : 0;

  useEffect(() => {
    if (!mounted) return;
    if (totalCount > prevCountRef.current) {
      setBadgeKey((k) => k + 1);
    }
    prevCountRef.current = totalCount;
  }, [totalCount, mounted]);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    const backdrop = backdropRef.current;
    if (!renderMobileMenu || !backdrop || prefersReducedMotion()) return;
    const tween = gsap.fromTo(
      backdrop,
      { opacity: mobileOpen ? 0 : 1 },
      { opacity: mobileOpen ? 1 : 0, duration: mobileOpen ? 0.24 : 0.22, ease: "power2.out" }
    );
    return () => {
      tween.kill();
    };
  }, [mobileOpen, renderMobileMenu]);

  const announcementText =
    settings?.announcement?.enabled === false
      ? null
      : settings?.announcement?.text ||
        `Fresh Thekua, Pedakiya, Tilkut, Lai, Malpua, Nimki & Sev • Free Delivery above ₹${settings?.freeShippingAbove ?? 699}`;

  return (
    <header ref={headerRef} className="sticky top-0 z-40 w-full max-w-full">
      {renderMobileMenu ? (
        <div
          ref={backdropRef}
          onClick={closeMobileMenu}
          aria-hidden="true"
          className="lg:hidden fixed inset-0 z-10 bg-[#3B2416]/45 backdrop-blur-[2px]"
        />
      ) : null}

      {announcementText ? (
        <div className="relative z-20 w-full max-w-full overflow-hidden bg-[#3B2416] text-[#FFF8EC] text-[11px] sm:text-xs py-1.5 font-medium">
          <div className="animate-marquee flex items-center">
            {[0, 1].map((halfIdx) => (
              <div
                key={halfIdx}
                aria-hidden={halfIdx === 1 || undefined}
                className="flex items-center gap-8 sm:gap-12 pr-8 sm:pr-12 shrink-0"
              >
                {Array.from({ length: 4 }).map((_, itemIdx) => (
                  <Link
                    key={itemIdx}
                    href={settings?.announcement?.link || "/shop"}
                    tabIndex={halfIdx === 0 && itemIdx === 0 ? undefined : -1}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap hover:text-[#F5C518] transition-colors shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#F5C518] shrink-0" />
                    <span>{announcementText}</span>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <nav
        aria-label="Main Navigation"
        className={`relative z-20 w-full bg-[#FFF8EC]/95 backdrop-blur-md transition-shadow duration-200 ${
          scrolled ? "shadow-md border-b border-base-300" : ""
        }`}
      >
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <SandwichToggleButton mobileOpen={mobileOpen} onToggle={toggleMobileMenu} />

            <Link href="/" className="flex items-center gap-1.5 sm:gap-2.5 group min-w-0">
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#B51E06] text-[#F5C518] font-heading font-extrabold text-base sm:text-lg flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0">
                T
              </span>
              <span className="font-heading text-lg sm:text-[1.65rem] font-extrabold text-[#B51E06] tracking-tight truncate">
                {publicEnv.NEXT_PUBLIC_SITE_NAME.toUpperCase()}
              </span>
            </Link>
          </div>

          <ul className="hidden lg:flex items-center gap-7 font-semibold text-sm text-[#3B2416]">
            {DESKTOP_NAV_LINKS.map((link) => {
              const isActive =
                pathname === link.href || Boolean(pathname?.startsWith(`${link.href}/`));
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`relative py-1 transition-colors ${
                      isActive ? "text-[#B51E06]" : "text-[#3B2416]/85 hover:text-[#B51E06]"
                    }`}
                  >
                    {link.label}
                    {isActive ? (
                      <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#B51E06] rounded-full" />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                closeMobileMenu();
                setSearchOpen((prev) => !prev);
              }}
              aria-label="Search snacks"
              aria-expanded={searchOpen}
              className={`btn btn-ghost btn-sm btn-circle border border-[#3B2416]/15 hover:bg-[#F6E8D0] text-[#3B2416] ${
                searchOpen ? "bg-[#F6E8D0]" : ""
              }`}
            >
              {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            </button>

            <AccountMenu
              mounted={mounted}
              authenticated={authenticated}
              user={user}
              profile={profile}
            />

            <button
              type="button"
              onClick={() => {
                closeMobileMenu();
                openDrawer();
              }}
              aria-label={`Open shopping cart with ${totalCount} items`}
              className="btn btn-sm rounded-full bg-[#F5C518] hover:bg-[#e5b612] text-[#3B2416] border-none font-bold px-3 sm:px-4 gap-1.5 shadow-sm"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline text-xs">Cart</span>
              <span
                key={badgeKey}
                className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#3B2416] text-[#FFF8EC] text-[10px] font-bold animate-badge-pop"
              >
                {totalCount}
              </span>
            </button>
          </div>
        </div>

        <NavbarSearch isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

        <MobileSnackDrawer
          mobileOpen={mobileOpen}
          renderMobileMenu={renderMobileMenu}
          onUnmounted={handleDrawerUnmounted}
          onClose={closeMobileMenu}
          pathname={pathname}
          authenticated={authenticated}
        />
      </nav>
    </header>
  );
}
