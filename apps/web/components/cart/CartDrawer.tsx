"use client";

import { formatINR, type StoreSettingsDTO } from "@tasteiy/shared";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useMounted } from "@/hooks/useMounted";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary";
import { notify } from "@/lib/notify";
import { computeCartTotals, validateCouponCode } from "@/lib/pricing";
import { useCartStore } from "@/stores/cart-store";

export function CartDrawer({ settings }: { settings?: StoreSettingsDTO | null }) {
  const {
    items,
    couponCode,
    discount,
    drawerOpen,
    closeDrawer,
    updateQty,
    removeItem,
    applyCoupon,
    clearCoupon,
  } = useCartStore();

  const mounted = useMounted();
  const [codeInput, setCodeInput] = useState("");
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen, closeDrawer]);

  if (!mounted || !drawerOpen) return null;

  const { subtotal, totalCount, effectiveDiscount, shipping, total, remainingForFree, progressPct } =
    computeCartTotals(items, discount, settings);

  const handleApplyCoupon = async () => {
    const trimmed = codeInput.trim().toUpperCase();
    if (!trimmed || subtotal <= 0) return;
    setCheckingCoupon(true);
    try {
      const coupon = await validateCouponCode(trimmed, subtotal);
      applyCoupon(coupon.code, coupon.discount);
      setCodeInput("");
      notify.success(`Coupon ${coupon.code} applied!`);
    } catch (err) {
      clearCoupon();
      notify.error(err instanceof Error ? err.message : "Invalid coupon code");
    } finally {
      setCheckingCoupon(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Cart">
      <div
        className="fixed inset-0 bg-neutral/50 backdrop-blur-sm transition-opacity"
        onClick={closeDrawer}
      />

      <aside className="relative z-10 w-full max-w-md bg-base-100 h-full shadow-2xl border-l border-base-300 flex flex-col animate-drawer-in">
        {/* Header */}
        <div className="px-5 py-4 border-b border-base-300 flex items-center justify-between bg-base-200/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary text-primary-content flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading text-xl font-bold text-neutral leading-none">
                Your Snack Dabba
              </h2>
              <p className="text-xs text-neutral/70 mt-1">
                {totalCount} {totalCount === 1 ? "item" : "items"} selected
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart drawer"
            className="btn btn-ghost btn-sm btn-circle"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping progress bar */}
        {items.length > 0 ? (
          <div className="px-5 py-3 bg-base-200/50 border-b border-base-300 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-neutral">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-accent" />
                {remainingForFree > 0 ? (
                  <>
                    Add <strong className="text-secondary">{formatINR(remainingForFree)}</strong> for{" "}
                    <strong className="text-accent">FREE delivery</strong>
                  </>
                ) : (
                  <span className="text-accent font-semibold">
                    You unlocked FREE Pan-India Delivery!
                  </span>
                )}
              </span>
              <span className="text-neutral/60">{progressPct}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-base-300 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-300 rounded-full"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        ) : null}

        {/* Items list */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-base-200 border border-base-300 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-secondary" />
              </div>
              <div className="space-y-1 max-w-xs">
                <p className="font-heading text-xl font-bold text-neutral">Your cart is empty</p>
                <p className="text-sm text-neutral/70">
                  Explore Desi Ghee Thekua, Khoya Pedakiya, Gaya Tilkut, Lai, Malpua, Nimki &amp; Sev.
                </p>
              </div>
              <Link href="/shop" onClick={closeDrawer} className="btn btn-primary btn-sm gap-2">
                Browse Snacks <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.productId}-${item.weightLabel}`}
                className="flex gap-3 p-3 rounded-2xl bg-base-200/80 border border-base-300 hover:border-primary/60 transition-colors"
              >
                <Link
                  href={`/shop/${item.slug}`}
                  onClick={closeDrawer}
                  className="relative w-20 h-20 rounded-xl overflow-hidden bg-base-300 shrink-0"
                >
                  {item.image ? (
                    <Image
                      src={optimizeCloudinaryUrl(item.image, 200)}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  ) : null}
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/shop/${item.slug}`}
                        onClick={closeDrawer}
                        className="font-heading font-bold text-sm text-neutral hover:text-secondary line-clamp-1"
                      >
                        {item.name}
                      </Link>
                      {item.weightLabel ? (
                        <span className="inline-block text-[11px] bg-base-100 border border-base-300 px-2 py-0.5 rounded-full text-neutral/75 mt-1">
                          {item.weightLabel}
                        </span>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId, item.weightLabel)}
                      aria-label={`Remove ${item.name}`}
                      className="btn btn-ghost btn-xs btn-circle text-neutral/50 hover:text-error"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <div className="inline-flex items-center border border-base-300 bg-base-100 rounded-lg">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateQty(item.productId, item.weightLabel, item.qty - 1)}
                        className="p-1.5 hover:bg-base-200 rounded-l-lg text-neutral"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold text-neutral">{item.qty}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateQty(item.productId, item.weightLabel, item.qty + 1)}
                        className="p-1.5 hover:bg-base-200 rounded-r-lg text-neutral"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="font-bold text-sm text-neutral">
                      {formatINR(item.price * item.qty)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer summary */}
        {items.length > 0 ? (
          <div className="p-5 border-t border-base-300 bg-base-200/70 space-y-4">
            <div className="space-y-1.5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleApplyCoupon();
                      }
                    }}
                    placeholder="Coupon (e.g. TASTEIY10)"
                    className="input input-sm input-bordered w-full pl-8 bg-base-100 uppercase text-xs"
                  />
                </div>
                <button
                  type="button"
                  disabled={checkingCoupon || !codeInput.trim()}
                  onClick={handleApplyCoupon}
                  className="btn btn-sm btn-outline border-neutral text-neutral"
                >
                  {checkingCoupon ? "..." : "Apply"}
                </button>
              </div>
              {couponCode ? (
                <div className="flex items-center justify-between text-xs text-accent font-medium">
                  <span>Applied: {couponCode}</span>
                  <button type="button" onClick={clearCoupon} className="text-error hover:underline">
                    Remove
                  </button>
                </div>
              ) : null}
            </div>

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-neutral/80">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-neutral/80">
                <span>Shipping</span>
                <span className={shipping === 0 ? "text-accent font-semibold" : ""}>
                  {shipping === 0 ? "FREE" : formatINR(shipping)}
                </span>
              </div>
              {effectiveDiscount > 0 ? (
                <div className="flex justify-between text-accent font-medium">
                  <span>Discount ({couponCode})</span>
                  <span>-{formatINR(effectiveDiscount)}</span>
                </div>
              ) : null}
              <div className="flex justify-between font-bold text-base text-neutral pt-2 border-t border-base-300">
                <span>Estimated Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="btn btn-outline border-neutral text-neutral btn-sm h-10"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="btn btn-primary btn-sm h-10 gap-1.5"
              >
                Checkout <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
