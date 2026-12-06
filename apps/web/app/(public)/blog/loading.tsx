import { BlogCardSkeleton } from "@/components/skeletons/BlogCardSkeleton";

export default function BlogLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <div className="skeleton h-10 w-72" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <BlogCardSkeleton key={idx} />
        ))}
      </div>
    </div>
  );
}
