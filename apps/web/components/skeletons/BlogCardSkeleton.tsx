export function BlogCardSkeleton() {
  return (
    <div className="card bg-base-200 border border-base-300 overflow-hidden">
      <div className="skeleton h-48 w-full rounded-none" />
      <div className="card-body p-5 space-y-3">
        <div className="skeleton h-4 w-28" />
        <div className="skeleton h-6 w-4/5" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-2/3" />
      </div>
    </div>
  );
}
