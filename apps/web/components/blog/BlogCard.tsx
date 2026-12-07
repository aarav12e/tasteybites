import type { BlogPostDTO } from "@tasteiy/shared";
import { ArrowRight, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getCloudinaryBlurUrl, optimizeCloudinaryUrl } from "@/lib/cloudinary";

export function BlogCard({
  post,
  featured = false,
}: {
  post: BlogPostDTO;
  featured?: boolean;
}) {
  const blurUrl = getCloudinaryBlurUrl(post.coverImage.url);

  if (featured) {
    return (
      <article className="grid grid-cols-1 lg:grid-cols-12 bg-base-200/80 border border-base-300 rounded-[1.75rem] overflow-hidden hover:shadow-lg transition-all group">
        <Link
          href={`/blog/${post.slug}`}
          className="lg:col-span-7 relative block min-h-[260px] lg:min-h-[360px] bg-base-300 overflow-hidden"
        >
          <Image
            src={optimizeCloudinaryUrl(post.coverImage.url, 1100)}
            alt={post.coverImage.alt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
            placeholder={blurUrl ? "blur" : "empty"}
            blurDataURL={blurUrl}
          />
          <span className="absolute top-4 left-4 rounded-full bg-neutral/85 text-primary px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]">
            Featured Story
          </span>
        </Link>

        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center space-y-4">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-neutral/75">
            <span className="badge badge-sm bg-primary/25 text-neutral border-none font-semibold">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {post.readingTime} min read
            </span>
            {post.publishedAt ? (
              <span>
                •{" "}
                {new Date(post.publishedAt).toLocaleDateString("en-IN", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            ) : null}
          </div>

          <Link href={`/blog/${post.slug}`} className="hover:text-secondary transition-colors">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-neutral leading-tight">
              {post.title}
            </h2>
          </Link>

          <p className="font-prose text-sm sm:text-base text-neutral/80 leading-relaxed line-clamp-3">
            {post.excerpt}
          </p>

          <div className="pt-2">
            <Link
              href={`/blog/${post.slug}`}
              className="inline-flex items-center gap-2 text-sm font-semibold text-secondary hover:gap-3 transition-all"
            >
              Read full story <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="card bg-base-200/80 border border-base-300 rounded-2xl hover:shadow-md transition-all overflow-hidden group">
      <Link href={`/blog/${post.slug}`} className="relative block h-52 bg-base-300 overflow-hidden">
        <Image
          src={optimizeCloudinaryUrl(post.coverImage.url, 600)}
          alt={post.coverImage.alt}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          placeholder={blurUrl ? "blur" : "empty"}
          blurDataURL={blurUrl}
        />
      </Link>
      <div className="card-body p-5 space-y-2.5">
        <div className="flex items-center justify-between text-xs text-neutral/70">
          <span className="badge badge-sm bg-primary/25 text-neutral border-none font-medium">
            {post.category}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {post.readingTime} min read
          </span>
        </div>

        <Link href={`/blog/${post.slug}`} className="hover:text-secondary transition-colors">
          <h3 className="font-heading text-xl font-bold text-neutral line-clamp-2 leading-snug">
            {post.title}
          </h3>
        </Link>

        <p className="font-prose text-sm text-neutral/80 line-clamp-2 leading-relaxed">
          {post.excerpt}
        </p>

        <div className="pt-2 mt-auto">
          <Link
            href={`/blog/${post.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:gap-2.5 transition-all"
          >
            Read story <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
