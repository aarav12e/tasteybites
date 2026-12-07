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

const BLOG_TOPICS = [
  "Heritage & Recipes",
  "Snack History",
  "Ingredient Stories",
  "Food Culture",
] as const;

function buildPageHref(
  page: number,
  searchParams: { search?: string; category?: string; tag?: string }
) {
  const qs = new URLSearchParams();
  if (searchParams.search) qs.set("search", searchParams.search);
  if (searchParams.category) qs.set("category", searchParams.category);
  if (searchParams.tag) qs.set("tag", searchParams.tag);
  qs.set("page", String(page));
  return `/blog?${qs.toString()}`;
}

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

  const isFirstUnfilteredPage =
    (meta?.page || 1) === 1 && !searchParams.search && !searchParams.category && !searchParams.tag;
  const featuredPost = isFirstUnfilteredPage && posts.length > 0 ? posts[0] : null;
  const gridPosts = featuredPost ? posts.slice(1) : posts;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <header className="space-y-3 border-b border-base-300 pb-6">
        <p className="font-accent text-2xl text-secondary">Stories &amp; Recipes</p>
        <h1 className="text-4xl sm:text-5xl font-heading font-bold text-neutral tracking-tight">
          The Tasteiy Food Journal
        </h1>
        <p className="font-prose text-neutral/80 max-w-2xl text-base leading-relaxed">
          Explore the history of Bihari &amp; Indian heritage snacks, heirloom ingredients, festive
          traditions, and practical pantry storage notes.
        </p>

        <div className="flex flex-wrap gap-2 pt-2">
          <Link
            href="/blog"
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              !searchParams.category
                ? "bg-neutral text-base-100 border-neutral"
                : "bg-base-200 text-neutral/80 border-base-300 hover:border-neutral/40"
            }`}
          >
            All Topics
          </Link>
          {BLOG_TOPICS.map((topic) => (
            <Link
              key={topic}
              href={`/blog?category=${encodeURIComponent(topic)}`}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                searchParams.category === topic
                  ? "bg-primary text-primary-content border-primary"
                  : "bg-base-200 text-neutral/80 border-base-300 hover:border-primary/60"
              }`}
            >
              {topic}
            </Link>
          ))}
        </div>
      </header>

      <form
        method="GET"
        action="/blog"
        className="flex flex-wrap gap-3 bg-base-200 border border-base-300 rounded-2xl p-4"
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
          {BLOG_TOPICS.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>
        <button type="submit" className="btn btn-primary btn-sm rounded-xl">
          Filter
        </button>
        <Link href="/blog" className="btn btn-ghost btn-sm rounded-xl">
          Reset
        </Link>
      </form>

      {searchParams.tag ? (
        <div className="flex items-center gap-2 text-xs text-neutral/80">
          <span>Filtering by tag:</span>
          <span className="badge bg-primary/25 text-neutral border-none font-semibold">
            #{searchParams.tag}
          </span>
          <Link href="/blog" className="text-secondary hover:underline">
            Clear tag
          </Link>
        </div>
      ) : null}

      {posts.length > 0 ? (
        <div className="space-y-8">
          {featuredPost ? <BlogCard post={featuredPost} featured /> : null}

          {gridPosts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {gridPosts.map((post) => (
                <BlogCard key={post._id} post={post} />
              ))}
            </div>
          ) : null}

          {meta && meta.totalPages > 1 ? (
            <div className="flex justify-center gap-2 pt-4">
              {meta.page > 1 ? (
                <Link
                  href={buildPageHref(meta.page - 1, searchParams)}
                  className="btn btn-sm btn-outline rounded-full"
                >
                  Previous
                </Link>
              ) : null}
              <span className="btn btn-sm btn-ghost no-animation">
                Page {meta.page} of {meta.totalPages}
              </span>
              {meta.page < meta.totalPages ? (
                <Link
                  href={buildPageHref(meta.page + 1, searchParams)}
                  className="btn btn-sm btn-outline rounded-full"
                >
                  Next
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="bg-base-200 border border-base-300 rounded-2xl p-12 text-center space-y-3">
          <p className="font-heading text-2xl text-neutral">No articles found</p>
          <p className="text-sm text-neutral/70">
            Try clearing filters or check back soon for new stories from Tasteiy Kitchen.
          </p>
          <Link href="/blog" className="btn btn-primary btn-sm rounded-full px-5">
            View All Articles
          </Link>
        </div>
      )}
    </div>
  );
}
