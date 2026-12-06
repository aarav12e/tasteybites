import type { BlogPostDTO } from "@tasteiy/shared";
import type { Metadata } from "next";
import Link from "next/link";
import { BlogCard } from "@/components/blog/BlogCard";
import { safeServerFetch } from "@/lib/api";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Food & Heritage Blog",
  description:
    "Stories behind traditional Indian snacks, regional recipes, ingredient wisdom, and pantry storage guides.",
  alternates: { canonical: "/blog" },
};

export default async function BlogListPage({
  searchParams,
}: {
  searchParams: { search?: string; category?: string; tag?: string; page?: string };
}) {
  const params = new URLSearchParams();
  if (searchParams.search) params.set("search", searchParams.search);
  if (searchParams.category) params.set("category", searchParams.category);
  if (searchParams.tag) params.set("tag", searchParams.tag);
  params.set("page", searchParams.page || "1");
  params.set("limit", "9");

  const { data: posts, meta } = await safeServerFetch<BlogPostDTO[]>(
    `/blogs?${params.toString()}`,
    [],
    300
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <header className="space-y-2 border-b border-base-300 pb-6">
        <p className="font-accent text-2xl text-secondary">Stories &amp; Recipes</p>
        <h1 className="text-4xl font-heading font-bold text-neutral">The Tasteiy Food Journal</h1>
        <p className="text-neutral/80 max-w-2xl text-sm">
          Explore the history of Indian snacks, heirloom ingredients, festive traditions, and
          kitchen storage tips.
        </p>
      </header>

      <form
        method="GET"
        action="/blog"
        className="flex flex-wrap gap-3 bg-base-200 border border-base-300 rounded-box p-4"
      >
        <input
          type="search"
          name="search"
          defaultValue={searchParams.search || ""}
          placeholder="Search stories, ingredients..."
          className="input input-sm input-bordered w-full sm:flex-1 min-w-0 bg-base-100"
        />
        <select
          name="category"
          defaultValue={searchParams.category || ""}
          className="select select-sm select-bordered bg-base-100"
        >
          <option value="">All Topics</option>
          <option value="Snack History">Snack History</option>
          <option value="Ingredient Stories">Ingredient Stories</option>
          <option value="Food Culture">Food Culture</option>
          <option value="Heritage & Recipes">Heritage &amp; Recipes</option>
        </select>
        <button type="submit" className="btn btn-primary btn-sm">
          Filter
        </button>
        <Link href="/blog" className="btn btn-ghost btn-sm">
          Reset
        </Link>
      </form>

      {posts.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {posts.map((post) => (
              <BlogCard key={post._id} post={post} />
            ))}
          </div>
          {meta && meta.totalPages > 1 ? (
            <div className="flex justify-center gap-2 pt-4">
              {meta.page > 1 ? (
                <Link href={`/blog?page=${meta.page - 1}`} className="btn btn-sm btn-outline">
                  Previous
                </Link>
              ) : null}
              <span className="btn btn-sm btn-ghost no-animation">
                Page {meta.page} of {meta.totalPages}
              </span>
              {meta.page < meta.totalPages ? (
                <Link href={`/blog?page=${meta.page + 1}`} className="btn btn-sm btn-outline">
                  Next
                </Link>
              ) : null}
            </div>
          ) : null}
        </>
      ) : (
        <div className="bg-base-200 border border-base-300 rounded-box p-12 text-center space-y-3">
          <p className="font-heading text-2xl text-neutral">No articles found</p>
          <Link href="/blog" className="btn btn-primary btn-sm">
            View All Articles
          </Link>
        </div>
      )}
    </div>
  );
}
