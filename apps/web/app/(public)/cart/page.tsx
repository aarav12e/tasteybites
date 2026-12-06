"use client";

import { formatINR, type StoreSettingsDTO } from "@tasteiy/shared";
import { ArrowRight, ShoppingBag, Tag, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import useSWR from "swr";
import { apiFetch } from "@/lib/api";
import { useCartStore } from "@/lib/cart-store";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary";
import { notify } from "@/lib/notify";

export default function CartPage() {
  const { items, couponCode, discount, updateQty, removeItem, applyCoupon, clearCoupon } =
    useCartStore();
  const [mounted, setMounted] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const { data: settingsRes } = useSWR("/settings", () =>
    apiFetch<StoreSettingsDTO>("/settings")
  );
  const settings = settingsRes?.data;

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-4">
        <div className="skeleton h-10 w-48" />
        <div className="skeleton h-64 w-full rounded-box" />
      </div>
    );
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const freeAbove = settings?.freeShippingAbove ?? 799;
  const baseShipping = settings?.shippingFee ?? 60;
  const shipping = subtotal >= freeAbove || subtotal === 0 ? 0 : baseShipping;
  const total = Math.max(0, subtotal + shipping - discount);
  const remainingForFreeShipping = Math.max(0, freeAbove - subtotal);

  const handleApplyCoupon = async () => {
    const trimmed = codeInput.trim().toUpperCase();
    if (!trimmed) return;
    setCheckingCoupon(true);
    try {
      const res = await apiFetch<{ code: string; discount: number }>("/coupons/validate", {
        method: "POST",
        body: JSON.stringify({ code: trimmed, subtotal }),
      });
      applyCoupon(res.data.code, res.data.discount);
      notify.success(`Coupon ${res.data.code} applied! You save ${formatINR(res.data.discount)}.`);
    } catch (err) {
      clearCoupon();
      notify.error(err instanceof Error ? err.message : "Invalid coupon code");
    } finally {
      setCheckingCoupon(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-base-200 border border-base-300 mx-auto flex items-center justify-center">
          <ShoppingBag className="w-8 h-8 text-secondary" />
        </div>
        <h1 className="text-3xl font-heading font-bold text-neutral">Your Snack Dabba is Empty</h1>
        <p className="text-neutral/75">
          Fill it with crisp Kai Murukku, smoky Karupatti Chikki, or A2 Ghee Mysore Pak.
        </p>
        <Link href="/shop" className="btn btn-primary">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
      <h1 className="text-3xl sm:text-4xl font-heading font-bold text-neutral">Your Cart</h1>

      {remainingForFreeShipping > 0 ? (
        <div className="alert bg-base-200 border border-primary/40 text-sm">
          <span>
            Add <strong>{formatINR(remainingForFreeShipping)}</strong> more to unlock{" "}
            <strong className="text-accent">FREE Pan-India Delivery!</strong>
          </span>
        </div>
      ) : (
        <div className="alert bg-accent/15 border border-accent text-sm text-neutral">
          <span>You&apos;ve unlocked FREE Pan-India Delivery on this order!</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.weightLabel}`}
              className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-base-200 border border-base-300 rounded-box p-4"
            >
              <Link
                href={`/shop/${item.slug}`}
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

              <div className="flex-1 min-w-0">
                <Link
                  href={`/shop/${item.slug}`}
                  className="font-heading text-lg font-bold text-neutral hover:text-secondary"
                >
                  {item.name}
                </Link>
                {item.weightLabel ? (
                  <p className="text-xs text-neutral/70">Pack: {item.weightLabel}</p>
                ) : null}
                <p className="text-sm font-semibold text-neutral mt-1">
                  {formatINR(item.price)} each
                </p>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                <div className="join border border-base-300 bg-base-100">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => updateQty(item.productId, item.weightLabel, item.qty - 1)}
                    className="btn btn-xs join-item btn-ghost"
                  >
                    -
                  </button>
                  <span className="px-3 flex items-center text-sm font-semibold">{item.qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => updateQty(item.productId, item.weightLabel, item.qty + 1)}
                    className="btn btn-xs join-item btn-ghost"
                  >
                    +
                  </button>
                </div>

                <p className="font-bold text-neutral w-20 text-right">
                  {formatINR(item.price * item.qty)}
                </p>

                <button
                  type="button"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => removeItem(item.productId, item.weightLabel)}
                  className="btn btn-ghost btn-xs text-error"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-base-200 border border-base-300 rounded-box p-6 space-y-5">
            <h2 className="font-heading text-xl font-bold text-neutral">Order Summary</h2>

            <div className="space-y-2">
              <label className="label-text text-xs font-medium flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-secondary" /> Have a coupon code?
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="HERITAGE10"
                  className="input input-sm input-bordered flex-1 bg-base-100 uppercase"
                />
                <button
                  type="button"
                  disabled={checkingCoupon}
                  onClick={handleApplyCoupon}
                  className="btn btn-sm btn-outline border-neutral text-neutral"
                >
                  {checkingCoupon ? "..." : "Apply"}
                </button>
              </div>
              {couponCode ? (
                <div className="flex items-center justify-between text-xs text-accent font-medium">
                  <span>Applied: {couponCode}</span>
                  <button type="button" onClick={clearCoupon} className="underline text-error">
                    Remove
                  </button>
                </div>
              ) : null}
            </div>

            <div className="border-t border-base-300 pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{shipping === 0 ? "FREE" : formatINR(shipping)}</span>
              </div>
              {discount > 0 ? (
                <div className="flex justify-between text-accent font-medium">
                  <span>Discount ({couponCode})</span>
                  <span>-{formatINR(discount)}</span>
                </div>
              ) : null}
              <div className="flex justify-between font-bold text-lg text-neutral border-t border-base-300 pt-3">
                <span>Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <Link href="/checkout" className="btn btn-primary w-full gap-2">
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
