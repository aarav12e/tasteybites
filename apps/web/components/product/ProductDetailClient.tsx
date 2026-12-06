"use client";

import { formatINR, type ProductDTO } from "@tasteiy/shared";
import {
  Check,
  Flame,
  Heart,
  Loader2,
  MapPin,
  Minus,
  Plus,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useMounted } from "@/hooks/useMounted";
import { apiFetch } from "@/lib/api";
import { getCloudinaryBlurUrl, optimizeCloudinaryUrl } from "@/lib/cloudinary";
import { notify } from "@/lib/notify";
import { useCartStore } from "@/stores/cart-store";

interface PincodeResult {
  pincode: string;
  serviceable: boolean;
  estimatedDays: string | null;
  message: string;
}

export function ProductDetailClient({
  product,
  fssai = "10024042001234",
}: {
  product: ProductDTO;
  fssai?: string;
}) {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const savedIds = useCartStore((s) => s.savedIds);
  const toggleSaved = useCartStore((s) => s.toggleSaved);

  const mounted = useMounted();
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedWeightIdx, setSelectedWeightIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<"story" | "ingredients" | "care">("story");

  const [pincode, setPincode] = useState("");
  const [checkingPincode, setCheckingPincode] = useState(false);
  const [pincodeResult, setPincodeResult] = useState<PincodeResult | null>(null);

  const activeWeight = product.weightOptions?.[selectedWeightIdx];
  const price = activeWeight ? activeWeight.price : product.price;
  const stock = activeWeight ? activeWeight.stock : product.stock;
  const weightLabel = activeWeight ? activeWeight.label : "";

  const activeImg = product.images[selectedImageIdx] || product.images[0];
  const blurUrl = activeImg ? getCloudinaryBlurUrl(activeImg.url) : undefined;

  const isSaved = mounted && savedIds.includes(product._id);
  const inCartQty = mounted
    ? items.find((i) => i.productId === product._id && i.weightLabel === weightLabel)?.qty || 0
    : 0;

  const handleAddToCart = (redirectToCheckout = false) => {
    if (stock <= 0) return;
    addItem(
      {
        productId: product._id,
        slug: product.slug,
        name: product.name,
        image: activeImg?.url || "",
        price,
        weightLabel,
        maxStock: stock,
      },
      qty
    );
    notify.success(`Added ${qty} × ${product.name} to your cart`);
    if (redirectToCheckout) {
      router.push("/checkout");
    } else {
      openDrawer();
    }
  };

  const handlePincodeCheck = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = pincode.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      notify.error("Enter a valid 6-digit Indian pincode");
      return;
    }
    setCheckingPincode(true);
    try {
      const res = await apiFetch<PincodeResult>("/pincode-check", {
        method: "POST",
        body: JSON.stringify({ pincode: cleaned }),
      });
      setPincodeResult(res.data);
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Could not check pincode");
    } finally {
      setCheckingPincode(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url: shareUrl });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        notify.success("Product link copied!");
      }
    } catch {
      // User cancelled native share
    }
  };

  return (
    <div className="pb-20 md:pb-0">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Image gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-base-200 border border-base-300 group shadow-sm">
            {activeImg ? (
              <Image
                src={optimizeCloudinaryUrl(activeImg.url, 1000)}
                alt={activeImg.alt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                placeholder={blurUrl ? "blur" : "empty"}
                blurDataURL={blurUrl}
              />
            ) : null}

            <div className="absolute top-4 right-4 flex gap-2">
              <button
                type="button"
                onClick={() => toggleSaved(product._id)}
                aria-label={isSaved ? "Remove from saved" : "Save snack"}
                className={`btn btn-circle btn-sm bg-base-100/90 border-base-300 shadow ${
                  isSaved ? "text-secondary" : "text-neutral"
                }`}
              >
                <Heart className={`w-4 h-4 ${isSaved ? "fill-secondary" : ""}`} />
              </button>
              <button
                type="button"
                onClick={handleShare}
                aria-label="Share product"
                className="btn btn-circle btn-sm bg-base-100/90 border-base-300 shadow text-neutral"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {product.images.length > 1 ? (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={img.publicId}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    idx === selectedImageIdx
                      ? "border-secondary scale-105 shadow-sm"
                      : "border-base-300 opacity-75 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={optimizeCloudinaryUrl(img.url, 200)}
                    alt={img.alt}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {product.isVeg ? (
                <span className="badge bg-accent text-accent-content border-none">100% Pure Veg</span>
              ) : null}
              <span className="badge bg-base-200 border-base-300 text-neutral capitalize gap-1">
                <Flame className="w-3.5 h-3.5 text-secondary" />
                {product.spiceLevel}
              </span>
              {inCartQty > 0 ? (
                <button
                  type="button"
                  onClick={openDrawer}
                  className="badge bg-primary/25 border-primary/50 text-neutral font-medium hover:bg-primary/40"
                >
                  {inCartQty} in your cart
                </button>
              ) : null}
              <span className="inline-flex items-center gap-1 text-sm font-medium ml-auto">
                <Star className="w-4 h-4 fill-primary text-primary" />
                {product.ratingAvg.toFixed(1)} ({product.ratingCount} reviews)
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-heading font-bold text-neutral">
              {product.name}
            </h1>
            <p className="font-accent text-xl text-secondary">
              Crafted fresh in small batches — zero preservatives
            </p>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-neutral">{formatINR(price)}</span>
            {product.compareAtPrice && product.compareAtPrice > price ? (
              <span className="text-lg line-through text-neutral/50">
                {formatINR(product.compareAtPrice)}
              </span>
            ) : null}
            {stock <= 0 ? (
              <span className="badge badge-error text-white ml-2">Out of Stock</span>
            ) : stock <= 5 ? (
              <span className="badge badge-warning text-neutral ml-2">Low stock ({stock} left)</span>
            ) : (
              <span className="badge badge-success text-white ml-2">In Stock</span>
            )}
          </div>

          {product.weightOptions && product.weightOptions.length > 0 ? (
            <div>
              <p className="text-sm font-semibold text-neutral mb-2">Select Pack Size</p>
              <div className="flex flex-wrap gap-2">
                {product.weightOptions.map((opt, idx) => (
                  <button
                    key={opt.sku}
                    type="button"
                    onClick={() => {
                      setSelectedWeightIdx(idx);
                      setQty(1);
                    }}
                    className={`btn btn-sm rounded-xl transition-all ${
                      idx === selectedWeightIdx
                        ? "btn-primary shadow-sm"
                        : "btn-outline border-base-300 text-neutral hover:border-neutral"
                    }`}
                  >
                    {opt.label} — {formatINR(opt.price)}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center border border-base-300 bg-base-200 rounded-xl">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-3 hover:bg-base-300/60 rounded-l-xl"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-4 font-semibold text-sm">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(stock || 10, q + 1))}
                className="p-3 hover:bg-base-300/60 rounded-r-xl"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={stock <= 0}
              onClick={() => handleAddToCart(false)}
              className="btn btn-primary flex-1 min-w-[160px] gap-2 rounded-xl"
            >
              <ShoppingBag className="w-4 h-4" />
              {stock <= 0 ? "Out of Stock" : "Add to Cart"}
            </button>

            <button
              type="button"
              disabled={stock <= 0}
              onClick={() => handleAddToCart(true)}
              className="btn btn-secondary flex-1 min-w-[140px] rounded-xl"
            >
              Buy Now
            </button>
          </div>

          {/* Delivery pincode check */}
          <div className="bg-base-200/80 border border-base-300 rounded-2xl p-4 space-y-2.5">
            <p className="text-xs font-semibold text-neutral flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-secondary" /> Check Delivery Availability
            </p>
            <form onSubmit={handlePincodeCheck} className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit pincode (e.g. 560001)"
                className="input input-sm input-bordered flex-1 bg-base-100 rounded-xl"
              />
              <button
                type="submit"
                disabled={checkingPincode}
                className="btn btn-sm btn-outline border-neutral text-neutral rounded-xl"
              >
                {checkingPincode ? <Loader2 className="w-4 h-4 animate-spin" /> : "Check"}
              </button>
            </form>
            {pincodeResult ? (
              <p
                className={`text-xs font-medium ${
                  pincodeResult.serviceable ? "text-accent" : "text-error"
                }`}
              >
                {pincodeResult.message}
                {pincodeResult.estimatedDays ? ` (${pincodeResult.estimatedDays})` : ""}
              </p>
            ) : null}
          </div>

          {/* Interactive Details Tabs */}
          <div className="space-y-3 pt-2 border-t border-base-300">
            <div className="flex gap-2">
              {[
                { key: "story" as const, label: "Description" },
                { key: "ingredients" as const, label: "Ingredients" },
                { key: "care" as const, label: "Shelf Life & Care" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`btn btn-xs h-8 px-3.5 rounded-full ${
                    activeTab === tab.key
                      ? "btn-neutral text-neutral-content"
                      : "bg-base-200 border-base-300 text-neutral"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="bg-base-200/80 border border-base-300 rounded-2xl p-4 text-sm text-neutral/85 leading-relaxed animate-fade-up">
              {activeTab === "story" ? (
                <p>{product.description}</p>
              ) : activeTab === "ingredients" ? (
                <p className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
                  <span>
                    {product.ingredients ||
                      "Traditional stone-ground flours, spices & cold-pressed oil"}
                  </span>
                </p>
              ) : (
                <p className="flex items-start gap-2">
                  <Truck className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <span>{product.shelfLife}</span>
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-neutral/75">
            <span className="inline-flex items-center gap-1">
              <Check className="w-4 h-4 text-accent" /> No Preservatives
            </span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-accent" /> FSSAI Lic: {fssai}
            </span>
          </div>
        </div>
      </div>

      {/* Mobile sticky Add-to-Cart bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-base-100/95 backdrop-blur border-t border-base-300 px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-neutral/70 line-clamp-1">{product.name}</p>
          <p className="font-bold text-neutral">{formatINR(price)}</p>
        </div>
        <button
          type="button"
          disabled={stock <= 0}
          onClick={() => handleAddToCart(false)}
          className="btn btn-primary btn-sm rounded-full gap-2 px-5"
        >
          <ShoppingBag className="w-4 h-4" />
          {stock <= 0 ? "Sold Out" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}
