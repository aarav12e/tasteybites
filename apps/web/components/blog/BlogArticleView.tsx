"use client";

import type { BlogPostDTO } from "@tasteiy/shared";
import { Clock, ExternalLink, Info, Share2 } from "lucide-react";
import Image from "next/image";
import { useMemo } from "react";
import { getCloudinaryBlurUrl, optimizeCloudinaryUrl } from "@/lib/cloudinary";
import { notify } from "@/lib/notify";

function extractHeadingsAndInjectIds(html: string) {
  const headings: { id: string; text: string; level: number }[] = [];
  let idx = 0;
  const transformed = html.replace(/<(h[23])([^>]*)>(.*?)<\/\1>/gi, (_m, tag, attrs, inner) => {
    const plain = inner.replace(/<[^>]+>/g, "").trim();
    const id = `section-${++idx}-${plain
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}`;
    headings.push({ id, text: plain, level: tag.toLowerCase() === "h2" ? 2 : 3 });
    return `<${tag}${attrs} id="${id}">${inner}</${tag}>`;
  });
  return { headings, transformed };
}

export function BlogArticleView({ post }: { post: BlogPostDTO }) {
  const { headings, transformed } = useMemo(
    () => extractHeadingsAndInjectIds(post.content),
    [post.content]
  );

  const blurUrl = getCloudinaryBlurUrl(post.coverImage.url);

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share) {
      try {
        await navigator.share({ title: post.title, text: post.excerpt, url: shareUrl });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      notify.success("Article link copied!");
    } catch {
      notify.error("Could not copy link");
    }
  };

  return (
    <article className="max-w-4xl mx-auto">
      <header className="space-y-4 mb-8">
        <div className="flex flex-wrap items-center gap-3 text-xs text-neutral/75">
          <span className="badge bg-primary text-primary-content border-none font-medium">
            {post.category}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {post.readingTime} min read
          </span>
          {post.publishedAt ? (
            <time dateTime={post.publishedAt}>
              {new Date(post.publishedAt).toLocaleDateString("en-IN", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </time>
          ) : null}
          <button
            type="button"
            onClick={handleShare}
            className="btn btn-xs btn-ghost ml-auto gap-1 text-neutral"
          >
            <Share2 className="w-3.5 h-3.5" /> Share
          </button>
        </div>

        <h1 className="text-3xl sm:text-5xl font-heading font-bold text-neutral">{post.title}</h1>
        <p className="text-lg text-neutral/80 font-prose">{post.excerpt}</p>

        <div className="relative aspect-[16/9] rounded-box overflow-hidden bg-base-200 border border-base-300 mt-4">
          <Image
            src={optimizeCloudinaryUrl(post.coverImage.url, 1200)}
            alt={post.coverImage.alt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 900px"
            className="object-cover"
            placeholder={blurUrl ? "blur" : "empty"}
            blurDataURL={blurUrl}
          />
        </div>
      </header>

      {/* Affiliate Disclosure Banner when post has affiliate links (Section 12 requirement) */}
      {post.affiliateLinks && post.affiliateLinks.length > 0 ? (
        <div
          role="note"
          className="alert bg-base-200 border border-primary/50 text-neutral mb-8 text-sm"
        >
          <Info className="w-5 h-5 text-secondary shrink-0" />
          <span>
            <strong>Affiliate Disclosure:</strong> Some kitchen tools or pantry links in this
            article are affiliate links. If you purchase through them, Tasteiy may earn a small
            commission at no extra cost to you.
          </span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {headings.length > 0 ? (
          <aside className="lg:col-span-4 order-first lg:order-last">
            <div className="lg:sticky lg:top-24 bg-base-200 border border-base-300 rounded-box p-5 space-y-3">
              <h2 className="font-heading text-lg font-bold text-neutral">In This Article</h2>
              <nav aria-label="Table of contents">
                <ul className="space-y-1.5 text-sm">
                  {headings.map((h) => (
                    <li key={h.id} className={h.level === 3 ? "pl-3 text-xs" : ""}>
                      <a
                        href={`#${h.id}`}
                        className="text-neutral/80 hover:text-secondary transition-colors"
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </aside>
        ) : null}

        <div className={headings.length > 0 ? "lg:col-span-8 min-w-0" : "lg:col-span-12 min-w-0"}>
          <div
            className="prose prose-lg max-w-none break-words overflow-x-hidden font-prose prose-headings:font-heading prose-headings:text-neutral prose-a:text-secondary"
            dangerouslySetInnerHTML={{ __html: transformed }}
          />

          {/* Gallery */}
          {post.gallery && post.gallery.length > 0 ? (
            <section className="mt-10 space-y-4">
              <h2 className="font-heading text-2xl font-bold text-neutral">Kitchen Gallery</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {post.gallery.map((item) => (
                  <figure
                    key={item.publicId}
                    className="bg-base-200 border border-base-300 rounded-box overflow-hidden"
                  >
                    <div className="relative h-52">
                      <Image
                        src={optimizeCloudinaryUrl(item.url, 600)}
                        alt={item.alt}
                        fill
                        sizes="(max-width: 640px) 100vw, 400px"
                        className="object-cover"
                      />
                    </div>
                    {item.caption ? (
                      <figcaption className="p-3 text-xs text-neutral/80">{item.caption}</figcaption>
                    ) : null}
                  </figure>
                ))}
              </div>
            </section>
          ) : null}

          {/* Affiliate Links Block */}
          {post.affiliateLinks && post.affiliateLinks.length > 0 ? (
            <section className="mt-10 bg-base-200 border border-base-300 rounded-box p-6 space-y-4">
              <h2 className="font-heading text-xl font-bold text-neutral">
                Recommended Kitchen Tools &amp; Pantry Picks
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {post.affiliateLinks.map((link, idx) => (
                  <a
                    key={`${link.url}-${idx}`}
                    href={link.url}
                    target="_blank"
                    rel="sponsored nofollow noopener noreferrer"
                    className="flex items-center justify-between gap-3 bg-base-100 border border-base-300 rounded-xl p-4 hover:border-secondary transition-colors"
                  >
                    <div>
                      <p className="font-semibold text-neutral text-sm">{link.label}</p>
                      <p className="text-xs text-neutral/70">Available at {link.merchant}</p>
                    </div>
                    <ExternalLink className="w-4 h-4 text-secondary shrink-0" />
                  </a>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </article>
  );
}
