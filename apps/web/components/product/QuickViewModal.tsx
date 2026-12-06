"use client";

import { formatINR, type ProductDTO } from "@tasteiy/shared";
import { ArrowRight, Flame, Minus, Plus, ShoppingBag, Sparkles, Star, Truck, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary";
import { notify } from "@/lib/notify";
import { useCartStore } from "@/stores/cart-store";

export function QuickViewModal({
  product,
  onClose,
}: {
  product: ProductDTO | null;
  onClose: () => void;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);

  const [selectedImgIdx, setSelectedImgIdx] = useState(0);
  const [selectedWeightIdx, setSelectedWeightIdx] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setSelectedImgIdx(0);
    setSelectedWeightIdx(0);
    setQty(1);
  }, [product?._id]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const activeWeight = product.weightOptions?.[selectedWeightIdx];
  const price = activeWeight ? activeWeight.price : product.price;
  const stock = activeWeight ? activeWeight.stock : product.stock;
  const weightLabel = activeWeight ? activeWeight.label : "";
  const activeImg = product.images?.[selectedImgIdx] || product.images?.[0];

  const handleAdd = () => {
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
    notify.success(`Added ${qty} × ${product.name} to cart`);
    onClose();
    openDrawer();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view ${product.name}`}
    >
      <div className="fixed inset-0 bg-neutral/55 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 w-full max-w-3xl bg-base-100 rounded-t-3xl sm:rounded-box border border-base-300 shadow-2xl overflow-hidden animate-modal-pop max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="btn btn-circle btn-sm bg-base-100/90 border-base-300 absolute top-3 right-3 z-20"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Gallery */}
          <div className="bg-base-200 p-4 flex flex-col gap-3">
            <div className="relative aspect-square rounded-xl overflow-hidden bg-base-300">
              {activeImg ? (
                <Image
                  src={optimizeCloudinaryUrl(activeImg.url, 800)}
                  alt={activeImg.alt || product.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="object-cover"
                />
              ) : null}
              {product.isVeg ? (
                <span className="badge badge-sm bg-accent text-accent-content border-none absolute top-3 left-3">
                  100% Pure Veg
                </span>
              ) : null}
            </div>

            {product.images.length > 1 ? (
              <div className="flex gap-2 overflow-x-auto">
                {product.images.map((img, idx) => (
                  <button
                    key={img.publicId}
                    type="button"
                    onClick={() => setSelectedImgIdx(idx)}
                    className={`relative w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 ${
                      idx === selectedImgIdx ? "border-secondary" : "border-base-300"
                    }`}
                  >
                    <Image
                      src={optimizeCloudinaryUrl(img.url, 160)}
                      alt={img.alt}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Info */}
          <div className="p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs">
                <span className="badge bg-base-200 border-base-300 capitalize gap-1">
                  <Flame className="w-3 h-3 text-secondary" /> {product.spiceLevel}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-neutral ml-auto">
                  <Star className="w-3.5 h-3.5 fill-primary text-primary" />
                  {product.ratingAvg.toFixed(1)} ({product.ratingCount})
                </span>
              </div>

              <h3 className="font-heading text-2xl font-bold text-neutral">{product.name}</h3>
              <p className="text-sm text-neutral/80 leading-relaxed">{product.shortDescription}</p>

              <div className="flex items-baseline gap-2.5 pt-1">
                <span className="text-2xl font-bold text-neutral">{formatINR(price)}</span>
                {product.compareAtPrice && product.compareAtPrice > price ? (
                  <span className="text-sm line-through text-neutral/50">
                    {formatINR(product.compareAtPrice)}
                  </span>
                ) : null}
                <span
                  className={`badge badge-sm ml-auto ${
                    stock <= 0
                      ? "badge-error text-white"
                      : stock <= 5
                        ? "badge-warning text-neutral"
                        : "badge-success text-white"
                  }`}
                >
                  {stock <= 0 ? "Out of stock" : stock <= 5 ? `Only ${stock} left` : "In stock"}
                </span>
              </div>

              {product.weightOptions && product.weightOptions.length > 0 ? (
                <div className="space-y-1.5 pt-1">
                  <p className="text-xs font-semibold text-neutral/75 uppercase tracking-wide">
                    Pack Size
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.weightOptions.map((opt, idx) => (
                      <button
                        key={opt.sku}
                        type="button"
                        onClick={() => {
                          setSelectedWeightIdx(idx);
                          setQty(1);
                        }}
                        className={`btn btn-xs h-8 px-3 ${
                          idx === selectedWeightIdx
                            ? "btn-primary"
                            : "btn-outline border-base-300 text-neutral"
                        }`}
                      >
                        {opt.label} · {formatINR(opt.price)}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="grid grid-cols-2 gap-2 pt-2 text-xs text-neutral/80">
                <div className="bg-base-200 rounded-xl p-2.5 border border-base-300">
                  <span className="font-semibold text-neutral flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-secondary" /> Ingredients
                  </span>
                  <p className="line-clamp-2 mt-0.5">
                    {product.ingredients || "Heirloom grains, spices & cold-pressed oil"}
                  </p>
                </div>
                <div className="bg-base-200 rounded-xl p-2.5 border border-base-300">
                  <span className="font-semibold text-neutral flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-accent" /> Shelf Life
                  </span>
                  <p className="line-clamp-2 mt-0.5">{product.shelfLife}</p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-base-300">
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center border border-base-300 bg-base-200 rounded-xl">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-2.5 hover:bg-base-300/60 rounded-l-xl"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 text-sm font-semibold">{qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => Math.min(stock || 10, q + 1))}
                    className="p-2.5 hover:bg-base-300/60 rounded-r-xl"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={stock <= 0}
                  onClick={handleAdd}
                  className="btn btn-primary flex-1 gap-2"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {stock <= 0 ? "Out of Stock" : "Add to Cart"}
                </button>
              </div>

              <Link
                href={`/shop/${product.slug}`}
                onClick={onClose}
                className="btn btn-ghost btn-sm w-full gap-1 text-secondary"
              >
                View Full Product Details <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
