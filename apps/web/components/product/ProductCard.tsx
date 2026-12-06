"use client";

import { formatINR, type ProductDTO } from "@tasteiy/shared";
import { Eye, Heart, Minus, Plus, ShoppingBag, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useMounted } from "@/hooks/useMounted";
import { getCloudinaryBlurUrl, optimizeCloudinaryUrl } from "@/lib/cloudinary";
import { notify } from "@/lib/notify";
import { useCartStore } from "@/stores/cart-store";

export function ProductCard({
  product,
  onQuickView,
}: {
  product: ProductDTO;
  onQuickView?: (product: ProductDTO) => void;
}) {
  const items = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const updateQty = useCartStore((s) => s.updateQty);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const savedIds = useCartStore((s) => s.savedIds);
  const toggleSaved = useCartStore((s) => s.toggleSaved);

  const mounted = useMounted();
  const [selectedWeightIdx, setSelectedWeightIdx] = useState(0);

  const weights = product.weightOptions || [];
  const activeWeight = weights[selectedWeightIdx] || weights[0];
  const displayPrice = activeWeight ? activeWeight.price : product.price;
  const availableStock = activeWeight ? activeWeight.stock : product.stock;
  const weightLabel = activeWeight ? activeWeight.label : "";

  const mainImage = product.images?.[0];
  const hoverImage = product.images?.[1];
  const blurUrl = mainImage ? getCloudinaryBlurUrl(mainImage.url) : undefined;

  const hasDiscount = Boolean(product.compareAtPrice && product.compareAtPrice > displayPrice);
  const discountPct = hasDiscount
    ? Math.round(((product.compareAtPrice! - displayPrice) / product.compareAtPrice!) * 100)
    : 0;

  const cartItem = mounted
    ? items.find((i) => i.productId === product._id && i.weightLabel === weightLabel)
    : undefined;
  const isSaved = mounted && savedIds.includes(product._id);

  const handleQuickAdd = () => {
    if (availableStock <= 0) return;
    addItem(
      {
        productId: product._id,
        slug: product.slug,
        name: product.name,
        image: mainImage?.url || "",
        price: displayPrice,
        weightLabel,
        maxStock: availableStock,
      },
      1
    );
    notify.success(`Added ${product.name} to cart!`);
    openDrawer();
  };

  return (
    <article className="card bg-base-200/80 border border-base-300 hover:border-primary/70 hover:shadow-lg transition-[border-color,box-shadow] duration-200 overflow-hidden group h-full rounded-2xl min-w-0">
      <div className="relative h-36 sm:h-56 bg-base-300 overflow-hidden">
        <Link href={`/shop/${product.slug}`} className="block w-full h-full relative">
          {mainImage ? (
            <Image
              src={optimizeCloudinaryUrl(mainImage.url, 600)}
              alt={mainImage.alt}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
              className={`object-cover transition-all duration-500 ${
                hoverImage ? "group-hover:opacity-0" : "group-hover:scale-105"
              }`}
              placeholder={blurUrl ? "blur" : "empty"}
              blurDataURL={blurUrl}
            />
          ) : null}

          {hoverImage ? (
            <Image
              src={optimizeCloudinaryUrl(hoverImage.url, 600)}
              alt={hoverImage.alt || product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
            />
          ) : null}
        </Link>

        {/* Top-left badges */}
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-wrap gap-1 pointer-events-none">
          {product.isVeg ? (
            <span
              title="100% Pure Veg"
              className="badge badge-xs sm:badge-sm bg-accent text-accent-content border-none font-medium shadow-sm"
            >
              Veg
            </span>
          ) : null}
          {hasDiscount ? (
            <span className="badge badge-xs sm:badge-sm bg-secondary text-secondary-content border-none font-medium shadow-sm">
              {discountPct}% OFF
            </span>
          ) : null}
        </div>

        {/* Top-right action buttons */}
        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleSaved(product._id)}
            aria-label={isSaved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
            className={`btn btn-circle btn-xs bg-base-100/90 border-base-300 shadow-sm hover:scale-110 transition-transform ${
              isSaved ? "text-secondary" : "text-neutral/70"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isSaved ? "fill-secondary" : ""}`} />
          </button>

          {onQuickView ? (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label={`Quick view ${product.name}`}
              className="btn btn-circle btn-xs bg-base-100/90 border-base-300 text-neutral/80 shadow-sm md:opacity-0 md:group-hover:opacity-100 hover:scale-110 transition-all"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
          ) : null}
        </div>

        {/* Stock pill */}
        {availableStock <= 0 ? (
          <span className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 badge badge-xs sm:badge-sm bg-neutral text-neutral-content border-none shadow-sm">
            Out of Stock
          </span>
        ) : availableStock <= 5 ? (
          <span className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 badge badge-xs sm:badge-sm badge-warning text-neutral border-none font-medium shadow-sm">
            Only {availableStock} left
          </span>
        ) : null}
      </div>

      <div className="card-body p-3 sm:p-4 flex flex-col justify-between gap-2 sm:gap-3">
        <div>
          <div className="flex items-center justify-between text-[11px] sm:text-xs text-neutral/70 mb-0.5 sm:mb-1">
            <span className="truncate">
              {typeof product.category === "object" ? product.category?.name : "Fresh Food"}
            </span>
            <span className="inline-flex items-center gap-0.5 sm:gap-1 font-medium text-neutral shrink-0">
              <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-primary text-primary" />
              {product.ratingAvg.toFixed(1)}
            </span>
          </div>

          <Link href={`/shop/${product.slug}`} className="hover:text-secondary transition-colors">
            <h3 className="font-heading text-sm sm:text-lg font-bold text-neutral line-clamp-1">
              {product.name}
            </h3>
          </Link>
          <p className="text-[11px] sm:text-xs text-neutral/80 line-clamp-2 mt-0.5 sm:mt-1">
            {product.shortDescription}
          </p>

          {/* Interactive portion/weight switcher */}
          {weights.length > 1 ? (
            <div className="flex flex-wrap gap-1 sm:gap-1.5 mt-2">
              {weights.map((opt, idx) => (
                <button
                  key={opt.sku || opt.label}
                  type="button"
                  onClick={() => setSelectedWeightIdx(idx)}
                  className={`px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-[11px] rounded-full border transition-colors ${
                    idx === selectedWeightIdx
                      ? "bg-neutral text-neutral-content border-neutral font-medium"
                      : "bg-base-100 text-neutral/80 border-base-300 hover:border-neutral/50"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-2 border-t border-base-300">
          <div className="min-w-0">
            <span className="text-sm sm:text-lg font-bold text-neutral">
              {formatINR(displayPrice)}
            </span>
            {hasDiscount ? (
              <span className="text-[10px] sm:text-xs line-through text-neutral/50 ml-1">
                {formatINR(product.compareAtPrice!)}
              </span>
            ) : null}
            {weightLabel && weights.length <= 1 ? (
              <span className="block text-[10px] sm:text-[11px] text-neutral/70 truncate">
                {weightLabel}
              </span>
            ) : null}
          </div>

          {cartItem ? (
            <div className="inline-flex items-center bg-primary rounded-xl border border-primary/80 shadow-sm shrink-0">
              <button
                type="button"
                aria-label={`Decrease ${product.name} quantity`}
                onClick={() => updateQty(product._id, weightLabel, cartItem.qty - 1)}
                className="p-1.5 text-primary-content hover:bg-black/10 rounded-l-xl"
              >
                <Minus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
              <span className="px-2 text-xs font-bold text-primary-content">{cartItem.qty}</span>
              <button
                type="button"
                aria-label={`Increase ${product.name} quantity`}
                disabled={cartItem.qty >= availableStock}
                onClick={() => updateQty(product._id, weightLabel, cartItem.qty + 1)}
                className="p-1.5 text-primary-content hover:bg-black/10 rounded-r-xl disabled:opacity-40"
              >
                <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={availableStock <= 0}
              onClick={handleQuickAdd}
              aria-label={`Add ${product.name} to cart`}
              className="btn btn-primary btn-xs sm:btn-sm gap-1 rounded-xl shrink-0 min-h-[30px] sm:min-h-[34px] px-2.5 sm:px-3"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>{availableStock <= 0 ? "Sold" : "Add"}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
