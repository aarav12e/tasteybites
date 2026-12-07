export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calculateReadingTime(htmlOrText: string): number {
  const plain = htmlOrText.replace(/<[^>]+>/g, " ").trim();
  const words = plain ? plain.split(/\s+/).length : 0;
  return Math.max(1, Math.ceil(words / 200));
}

export function calculateCouponDiscount(
  subtotal: number,
  coupon: {
    type: "percent" | "flat";
    value: number;
    minOrder: number;
    maxDiscount?: number | null;
  }
): number {
  if (subtotal < coupon.minOrder) return 0;
  let discount =
    coupon.type === "percent" ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
  if (coupon.maxDiscount && coupon.maxDiscount > 0) {
    discount = Math.min(discount, coupon.maxDiscount);
  }
  return Math.min(discount, subtotal);
}

/**
 * Converts either a pasted Maps URL or raw `lat, lng` coordinates
 * into a safe clickable Google Maps URL.
 */
export function toGoogleMapsHref(gpsLocation?: string | null): string | null {
  if (!gpsLocation) return null;
  const trimmed = gpsLocation.trim();
  if (!trimmed) return null;
  if (/^https?:\/\/\S+$/i.test(trimmed)) {
    return trimmed;
  }
  if (/^-?\d{1,2}(\.\d+)?,\s*-?\d{1,3}(\.\d+)?$/.test(trimmed)) {
    return `https://maps.google.com/?q=${encodeURIComponent(trimmed.replace(/\s+/g, ""))}`;
  }
  return null;
}
