import type { StoreSettingsDTO } from "@tasteiy/shared";
import type { CartItem } from "@/stores/cart-store";
import { apiFetch } from "./api";

export interface CartTotals {
  subtotal: number;
  totalCount: number;
  freeAbove: number;
  shipping: number;
  effectiveDiscount: number;
  total: number;
  remainingForFree: number;
  progressPct: number;
}

/** Computes consistent cart subtotal, shipping fee, free-delivery progress, and payable total. */
export function computeCartTotals(
  items: Pick<CartItem, "price" | "qty">[],
  discount: number,
  settings?: StoreSettingsDTO | null,
  minPayableTotal = 0
): CartTotals {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalCount = items.reduce((sum, item) => sum + item.qty, 0);
  const freeAbove = settings?.freeShippingAbove ?? 799;
  const baseShipping = settings?.shippingFee ?? 60;
  const shipping = subtotal >= freeAbove || subtotal === 0 ? 0 : baseShipping;
  const effectiveDiscount = Math.min(discount, subtotal);
  const total = Math.max(minPayableTotal, subtotal + shipping - effectiveDiscount);
  const remainingForFree = Math.max(0, freeAbove - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / Math.max(1, freeAbove)) * 100));

  return {
    subtotal,
    totalCount,
    freeAbove,
    shipping,
    effectiveDiscount,
    total,
    remainingForFree,
    progressPct,
  };
}

/** Validates a promo coupon code against the backend API for a given subtotal. */
export async function validateCouponCode(
  code: string,
  subtotal: number
): Promise<{ code: string; discount: number }> {
  const res = await apiFetch<{ code: string; discount: number }>("/coupons/validate", {
    method: "POST",
    body: JSON.stringify({ code: code.trim().toUpperCase(), subtotal }),
  });
  return res.data;
}
