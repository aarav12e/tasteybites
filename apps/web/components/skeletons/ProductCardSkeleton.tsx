export function ProductCardSkeleton() {
  return (
    <div className="card bg-base-200 border border-base-300 overflow-hidden">
      <div className="skeleton h-56 w-full rounded-none" />
      <div className="card-body p-4 space-y-3">
        <div className="skeleton h-4 w-24" />
        <div className="skeleton h-6 w-3/4" />
        <div className="skeleton h-4 w-full" />
        <div className="flex justify-between items-center pt-2">
          <div className="skeleton h-6 w-20" />
          <div className="skeleton h-10 w-24 rounded-btn" />
        </div>
      </div>
    </div>
  );
}
