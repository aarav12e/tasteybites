import type { BlogPostDTO } from "@tasteiy/shared";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogArticleView } from "@/components/blog/BlogArticleView";
import { BlogCard } from "@/components/blog/BlogCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { apiFetch, safeServerFetch } from "@/lib/api";
import { publicEnv } from "@/lib/env";

export const revalidate = 300;

async function fetchBlog(slug: string): Promise<BlogPostDTO | null> {
  try {
    const res = await apiFetch<BlogPostDTO>(`/blogs/${slug}`, { revalidate: 300 });
    return res.data;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const post = await fetchBlog(params.slug);
  if (!post) return { title: "Article Not Found" };

  const title = post.seo?.title || post.title;
  const description = post.seo?.description || post.excerpt;
  const ogImage = post.seo?.ogImage || post.coverImage.url;

  return {
    title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      images: ogImage ? [{ url: ogImage, alt: post.coverImage.alt }] : undefined,
    },
  };
}

export default async function BlogDetailPage({ params }: { params: { slug: string } }) {
  const post = await fetchBlog(params.slug);
  if (!post) {
    notFound();
  }

  const relatedRes = await safeServerFetch<BlogPostDTO[]>("/blogs?limit=4", [], 300);
  const related = relatedRes.data.filter((b) => b._id !== post._id).slice(0, 3);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    image: [post.coverImage.url],
    datePublished: post.publishedAt || post.createdAt,
    dateModified: post.updatedAt,
    author: { "@type": "Organization", name: publicEnv.NEXT_PUBLIC_SITE_NAME },
    publisher: { "@type": "Organization", name: publicEnv.NEXT_PUBLIC_SITE_NAME },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-16">
      <JsonLd data={articleSchema} />

      <div className="text-xs breadcrumbs text-neutral/75 max-w-4xl mx-auto">
        <ul>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>
            <Link href="/blog">Blog</Link>
          </li>
          <li className="font-medium text-neutral">{post.title}</li>
        </ul>
      </div>

      <BlogArticleView post={post} />

      {related.length > 0 ? (
        <section className="max-w-6xl mx-auto pt-10 border-t border-base-300 space-y-6">
          <h2 className="font-heading text-2xl font-bold text-neutral">More from Our Kitchen</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((b) => (
              <BlogCard key={b._id} post={b} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
