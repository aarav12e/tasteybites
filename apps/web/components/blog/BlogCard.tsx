import type { BlogPostDTO } from "@tasteiy/shared";
import { Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getCloudinaryBlurUrl, optimizeCloudinaryUrl } from "@/lib/cloudinary";

export function BlogCard({ post }: { post: BlogPostDTO }) {
  const blurUrl = getCloudinaryBlurUrl(post.coverImage.url);

  return (
    <article className="card bg-base-200 border border-base-300 hover:shadow-md transition-shadow overflow-hidden group">
      <Link href={`/blog/${post.slug}`} className="relative block h-48 bg-base-300 overflow-hidden">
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
      <div className="card-body p-5 space-y-2">
        <div className="flex items-center justify-between text-xs text-neutral/70">
          <span className="badge badge-sm bg-primary/25 text-neutral border-none font-medium">
            {post.category}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {post.readingTime} min read
          </span>
        </div>

        <Link href={`/blog/${post.slug}`} className="hover:text-secondary transition-colors">
          <h3 className="font-heading text-xl font-bold text-neutral line-clamp-2">{post.title}</h3>
        </Link>

        <p className="text-sm text-neutral/80 line-clamp-2">{post.excerpt}</p>

        <div className="pt-2">
          <Link
            href={`/blog/${post.slug}`}
            className="text-sm font-semibold text-secondary hover:underline"
          >
            Read story →
          </Link>
        </div>
      </div>
    </article>
  );
}
