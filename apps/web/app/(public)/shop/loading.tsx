import { ProductCardSkeleton } from "@/components/skeletons/ProductCardSkeleton";

export default function ShopLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <div className="skeleton h-10 w-72" />
      <div className="skeleton h-16 w-full rounded-box" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, idx) => (
          <ProductCardSkeleton key={idx} />
        ))}
      </div>
    </div>
  );
}
