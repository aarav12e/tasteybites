"use client";

import { formatINR, type ProductDTO } from "@tasteiy/shared";
import { Check, Flame, ShieldCheck, ShoppingBag, Sparkles, Star, Truck } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCartStore } from "@/lib/cart-store";
import { getCloudinaryBlurUrl, optimizeCloudinaryUrl } from "@/lib/cloudinary";
import { notify } from "@/lib/notify";

export function ProductDetailClient({
  product,
  fssai = "10024042001234",
}: {
  product: ProductDTO;
  fssai?: string;
}) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedWeightIdx, setSelectedWeightIdx] = useState(0);
  const [qty, setQty] = useState(1);

  const activeWeight = product.weightOptions?.[selectedWeightIdx];
  const price = activeWeight ? activeWeight.price : product.price;
  const stock = activeWeight ? activeWeight.stock : product.stock;
  const weightLabel = activeWeight ? activeWeight.label : "";

  const activeImg = product.images[selectedImageIdx] || product.images[0];
  const blurUrl = activeImg ? getCloudinaryBlurUrl(activeImg.url) : undefined;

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
    }
  };

  return (
    <div className="pb-20 md:pb-0">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Image gallery */}
        <div className="space-y-4">
          <div className="relative aspect-square rounded-box overflow-hidden bg-base-200 border border-base-300">
            {activeImg ? (
              <Image
                src={optimizeCloudinaryUrl(activeImg.url, 1000)}
                alt={activeImg.alt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
                placeholder={blurUrl ? "blur" : "empty"}
                blurDataURL={blurUrl}
              />
            ) : null}
          </div>

          {product.images.length > 1 ? (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={img.publicId}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 ${
                    idx === selectedImageIdx ? "border-secondary" : "border-base-300"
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

          <p className="text-neutral/90 leading-relaxed">{product.description}</p>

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
                    className={`btn btn-sm ${
                      idx === selectedWeightIdx
                        ? "btn-primary"
                        : "btn-outline border-base-300 text-neutral"
                    }`}
                  >
                    {opt.label} — {formatINR(opt.price)}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div className="join border border-base-300 bg-base-200">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="btn btn-sm join-item btn-ghost"
              >
                -
              </button>
              <span className="px-4 flex items-center font-semibold text-sm">{qty}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(stock || 10, q + 1))}
                className="btn btn-sm join-item btn-ghost"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={stock <= 0}
              onClick={() => handleAddToCart(false)}
              className="btn btn-primary flex-1 min-w-[160px] gap-2"
            >
              <ShoppingBag className="w-4 h-4" />
              {stock <= 0 ? "Out of Stock" : "Add to Cart"}
            </button>

            <button
              type="button"
              disabled={stock <= 0}
              onClick={() => handleAddToCart(true)}
              className="btn btn-secondary flex-1 min-w-[140px]"
            >
              Buy Now
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-base-300 text-sm">
            <div className="bg-base-200 p-3.5 rounded-box border border-base-300">
              <p className="font-semibold text-neutral flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-secondary" /> Ingredients
              </p>
              <p className="text-xs text-neutral/80 mt-1">
                {product.ingredients || "Traditional stone-ground flours, spices & cold-pressed oil"}
              </p>
            </div>
            <div className="bg-base-200 p-3.5 rounded-box border border-base-300">
              <p className="font-semibold text-neutral flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-accent" /> Shelf Life &amp; Care
              </p>
              <p className="text-xs text-neutral/80 mt-1">{product.shelfLife}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-neutral/75 pt-2">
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
          className="btn btn-primary btn-sm gap-2 px-5"
        >
          <ShoppingBag className="w-4 h-4" />
          {stock <= 0 ? "Sold Out" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
}
