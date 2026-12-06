"use client";

import { Home, ShoppingBag, Store, User as UserIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useMounted } from "@/hooks/useMounted";
import { useCartStore } from "@/stores/cart-store";

export function MobileBottomNav() {
  const pathname = usePathname();
  const mounted = useMounted();
  const items = useCartStore((s) => s.items);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const { authenticated, user } = useCurrentUser();

  // Hide on focused conversion pages that have their own sticky bottom bar
  const isProductDetail = Boolean(pathname && pathname.startsWith("/shop/") && pathname !== "/shop");
  const isCheckout = pathname === "/checkout";
  if (isProductDetail || isCheckout) return null;

  const totalCount = mounted ? items.reduce((sum, i) => sum + i.qty, 0) : 0;

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-base-100/95 backdrop-blur-md border-t border-base-300 shadow-[0_-4px_20px_rgba(59,36,22,0.08)]"
    >
      <div className="grid grid-cols-4 h-16 max-w-md mx-auto">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            pathname === "/" ? "text-secondary font-semibold" : "text-neutral/70"
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </Link>

        <Link
          href="/shop"
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            pathname === "/shop" ? "text-secondary font-semibold" : "text-neutral/70"
          }`}
        >
          <Store className="w-5 h-5" />
          <span>Menu</span>
        </Link>

        <button
          type="button"
          onClick={openDrawer}
          className="relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-neutral/70 active:text-secondary"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" />
            {totalCount > 0 ? (
              <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-secondary text-secondary-content text-[10px] font-bold flex items-center justify-center">
                {totalCount}
              </span>
            ) : null}
          </div>
          <span>Cart</span>
        </button>

        <Link
          href="/account"
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            pathname === "/account" ? "text-secondary font-semibold" : "text-neutral/70"
          }`}
        >
          {mounted && authenticated && user?.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={user.avatar}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-5 h-5 rounded-full object-cover border border-base-300"
            />
          ) : (
            <UserIcon className="w-5 h-5" />
          )}
          <span>{mounted && authenticated ? "Account" : "Sign In"}</span>
        </Link>
      </div>
    </nav>
  );
}
