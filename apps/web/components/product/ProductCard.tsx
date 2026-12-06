"use client";

import { formatINR, type ProductDTO } from "@tasteiy/shared";
import { ShoppingBag, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCartStore } from "@/lib/cart-store";
import { getCloudinaryBlurUrl, optimizeCloudinaryUrl } from "@/lib/cloudinary";
import { notify } from "@/lib/notify";

export function ProductCard({ product }: { product: ProductDTO }) {
  const addItem = useCartStore((s) => s.addItem);
  const firstWeight = product.weightOptions?.[0];
  const displayPrice = firstWeight ? firstWeight.price : product.price;
  const availableStock = firstWeight ? firstWeight.stock : product.stock;
  const mainImage = product.images?.[0];
  const blurUrl = mainImage ? getCloudinaryBlurUrl(mainImage.url) : undefined;

  const hasDiscount = product.compareAtPrice && product.compareAtPrice > displayPrice;
  const discountPct = hasDiscount
    ? Math.round(((product.compareAtPrice! - displayPrice) / product.compareAtPrice!) * 100)
    : 0;

  const handleQuickAdd = () => {
    if (availableStock <= 0) return;
    addItem(
      {
        productId: product._id,
        slug: product.slug,
        name: product.name,
        image: mainImage?.url || "",
        price: displayPrice,
        weightLabel: firstWeight?.label || "",
        maxStock: availableStock,
      },
      1
    );
    notify.success(`Added ${product.name} to cart!`);
  };

  return (
    <article className="card bg-base-200 border border-base-300 hover:shadow-md transition-shadow overflow-hidden group">
      <Link href={`/shop/${product.slug}`} className="relative block h-56 bg-base-300 overflow-hidden">
        {mainImage ? (
          <Image
            src={optimizeCloudinaryUrl(mainImage.url, 600)}
            alt={mainImage.alt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            placeholder={blurUrl ? "blur" : "empty"}
            blurDataURL={blurUrl}
          />
        ) : null}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.isVeg ? (
            <span
              title="100% Pure Veg"
              className="badge badge-sm bg-accent text-accent-content border-none font-medium"
            >
              Pure Veg
            </span>
          ) : null}
          {hasDiscount ? (
            <span className="badge badge-sm bg-secondary text-secondary-content border-none font-medium">
              {discountPct}% OFF
            </span>
          ) : null}
        </div>

        {availableStock <= 0 ? (
          <span className="absolute bottom-3 left-3 badge bg-neutral text-neutral-content border-none">
            Out of Stock
          </span>
        ) : availableStock <= 5 ? (
          <span className="absolute bottom-3 left-3 badge badge-warning text-neutral border-none font-medium">
            Only {availableStock} left
          </span>
        ) : null}
      </Link>

      <div className="card-body p-4 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between text-xs text-neutral/70 mb-1">
            <span>
              {typeof product.category === "object" ? product.category?.name : "Traditional"}
            </span>
            <span className="inline-flex items-center gap-1 font-medium text-neutral">
              <Star className="w-3.5 h-3.5 fill-primary text-primary" />
              {product.ratingAvg.toFixed(1)}
            </span>
          </div>
          <Link href={`/shop/${product.slug}`} className="hover:text-secondary transition-colors">
            <h3 className="font-heading text-lg font-bold text-neutral line-clamp-1">
              {product.name}
            </h3>
          </Link>
          <p className="text-xs text-neutral/80 line-clamp-2 mt-1">{product.shortDescription}</p>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-base-300">
          <div>
            <span className="text-lg font-semibold text-neutral">{formatINR(displayPrice)}</span>
            {hasDiscount ? (
              <span className="text-xs line-through text-neutral/50 ml-1.5">
                {formatINR(product.compareAtPrice!)}
              </span>
            ) : null}
            {firstWeight ? (
              <span className="block text-[11px] text-neutral/70">{firstWeight.label}</span>
            ) : null}
          </div>

          <button
            type="button"
            disabled={availableStock <= 0}
            onClick={handleQuickAdd}
            aria-label={`Add ${product.name} to cart`}
            className="btn btn-primary btn-sm gap-1.5"
          >
            <ShoppingBag className="w-4 h-4" />
            {availableStock <= 0 ? "Sold Out" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
