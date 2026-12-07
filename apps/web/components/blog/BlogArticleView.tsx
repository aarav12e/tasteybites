"use client";

import type { BlogPostDTO } from "@tasteiy/shared";
import { Calendar, Clock, ExternalLink, Info, Share2, Tag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getCloudinaryBlurUrl, optimizeCloudinaryUrl } from "@/lib/cloudinary";
import { notify } from "@/lib/notify";

function extractHeadingsAndInjectIds(html: string) {
  const headings: { id: string; text: string; level: number }[] = [];
  let idx = 0;
  const transformed = html.replace(/<(h[23])([^>]*)>(.*?)<\/\1>/gi, (_m, tag, attrs, inner) => {
    const plain = inner.replace(/<[^>]+>/g, "").trim();
    const id = `section-${++idx}-${
      plain
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "heading"
    }`;
    headings.push({ id, text: plain, level: tag.toLowerCase() === "h2" ? 2 : 3 });
    const cleanedAttrs = String(attrs).replace(/\s+id=(["']).*?\1/gi, "");
    return `<${tag}${cleanedAttrs} id="${id}" class="scroll-mt-28">${inner}</${tag}>`;
  });
  return { headings, transformed };
}

export function BlogArticleView({
  post,
  isPreview = false,
}: {
  post: BlogPostDTO;
  isPreview?: boolean;
}) {
  const [readProgress, setReadProgress] = useState(0);

  const { headings, transformed } = useMemo(
    () => extractHeadingsAndInjectIds(post.content || ""),
    [post.content]
  );

  const hasCover = Boolean(post.coverImage?.url);
  const blurUrl = hasCover ? getCloudinaryBlurUrl(post.coverImage.url) : undefined;

  useEffect(() => {
    if (isPreview) return;
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [isPreview]);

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
    <>
      {!isPreview ? (
        <div
          aria-hidden="true"
          className="fixed top-0 left-0 right-0 h-1 bg-transparent z-50 pointer-events-none"
        >
          <div
            className="h-full bg-gradient-to-r from-primary via-secondary to-primary transition-[width] duration-75"
            style={{ width: `${readProgress}%` }}
          />
        </div>
      ) : null}

      <article className="max-w-4xl mx-auto">
        <header className="space-y-5 mb-10">
          <div className="flex flex-wrap items-center gap-3 text-xs text-neutral/75">
            <span className="inline-flex items-center rounded-full bg-primary/20 border border-primary/35 px-3 py-1 text-neutral font-semibold">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-secondary" /> {post.readingTime} min read
            </span>
            {post.publishedAt ? (
              <time dateTime={post.publishedAt} className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-secondary" />
                {new Date(post.publishedAt).toLocaleDateString("en-IN", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
            ) : null}
            {!isPreview ? (
              <button
                type="button"
                onClick={handleShare}
                className="btn btn-xs btn-ghost ml-auto gap-1.5 rounded-full text-neutral hover:bg-base-200"
              >
                <Share2 className="w-3.5 h-3.5" /> Share Story
              </button>
            ) : null}
          </div>

          <h1 className="text-3xl sm:text-5xl font-heading font-bold text-neutral leading-[1.12] tracking-tight">
            {post.title || "Untitled Story"}
          </h1>

          {post.excerpt ? (
            <p className="text-lg sm:text-xl text-neutral/80 font-prose leading-relaxed">
              {post.excerpt}
            </p>
          ) : null}

          <div className="flex items-center gap-3 pt-1">
            <div className="w-10 h-10 rounded-full bg-neutral text-primary font-heading font-bold text-lg flex items-center justify-center border border-primary/30 shrink-0">
              T
            </div>
            <div className="text-xs leading-snug">
              <p className="font-semibold text-neutral">Tasteiy Heritage Kitchen</p>
              <p className="text-neutral/65">Handmade Bihari Snacks &amp; Culinary Notes</p>
            </div>
          </div>

          {hasCover ? (
            <figure className="pt-2 space-y-2">
              <div className="relative aspect-[16/9] rounded-[1.5rem] overflow-hidden bg-base-200 border border-base-300 shadow-[0_20px_50px_-24px_rgba(59,36,22,0.28)]">
                <Image
                  src={optimizeCloudinaryUrl(post.coverImage.url, 1200)}
                  alt={post.coverImage.alt || post.title}
                  fill
                  priority={!isPreview}
                  sizes="(max-width: 1024px) 100vw, 900px"
                  className="object-cover"
                  placeholder={blurUrl ? "blur" : "empty"}
                  blurDataURL={blurUrl}
                />
              </div>
              {post.coverImage.alt ? (
                <figcaption className="text-xs text-neutral/65 italic px-1">
                  {post.coverImage.alt}
                </figcaption>
              ) : null}
            </figure>
          ) : (
            <div className="aspect-[16/9] rounded-[1.5rem] bg-base-200 border border-dashed border-base-300 flex items-center justify-center text-sm text-neutral/55">
              Upload or pick a cover image to see it framed here
            </div>
          )}
        </header>

        {/* Affiliate Disclosure Banner when post has affiliate links */}
        {post.affiliateLinks && post.affiliateLinks.length > 0 ? (
          <div
            role="note"
            className="rounded-2xl bg-base-200/80 border border-primary/45 text-neutral mb-8 px-4 py-3.5 text-sm flex items-start gap-3"
          >
            <Info className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
            <span>
              <strong>Affiliate Disclosure:</strong> Some kitchen tools or pantry links in this
              article are affiliate links. If you purchase through them, Tasteiy may earn a small
              commission at no extra cost to you.
            </span>
          </div>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {headings.length > 0 ? (
            <aside className="lg:col-span-4 order-first lg:order-last">
              <div className="lg:sticky lg:top-24 bg-base-200/75 border border-base-300 rounded-2xl p-5 space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-secondary">
                  Contents
                </p>
                <h2 className="font-heading text-lg font-bold text-neutral !mt-0.5">
                  In This Article
                </h2>
                <nav aria-label="Table of contents">
                  <ul className="space-y-2 text-sm border-l-2 border-base-300 pl-3.5">
                    {headings.map((h) => (
                      <li key={h.id} className={h.level === 3 ? "pl-3 text-xs" : ""}>
                        <a
                          href={`#${h.id}`}
                          className="text-neutral/80 hover:text-secondary transition-colors block leading-snug"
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
              className="prose prose-lg max-w-none break-words overflow-x-hidden font-prose article-dropcap prose-headings:font-heading prose-headings:text-neutral prose-headings:tracking-tight prose-p:leading-[1.85] prose-a:text-secondary prose-a:underline-offset-4 prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:bg-base-200/60 prose-blockquote:py-2 prose-blockquote:px-5 prose-blockquote:rounded-r-2xl prose-img:rounded-2xl prose-img:border prose-img:border-base-300"
              dangerouslySetInnerHTML={{ __html: transformed }}
            />

            {/* Tags */}
            {post.tags && post.tags.length > 0 ? (
              <div className="mt-10 pt-6 border-t border-base-300 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral/70 mr-1">
                  <Tag className="w-3.5 h-3.5" /> Topics:
                </span>
                {post.tags.map((tag) =>
                  isPreview ? (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full bg-base-200 border border-base-300 text-xs text-neutral/85"
                    >
                      #{tag}
                    </span>
                  ) : (
                    <Link
                      key={tag}
                      href={`/blog?tag=${encodeURIComponent(tag)}`}
                      className="px-3 py-1 rounded-full bg-base-200 border border-base-300 hover:border-secondary hover:text-secondary text-xs text-neutral/85 transition-colors"
                    >
                      #{tag}
                    </Link>
                  )
                )}
              </div>
            ) : null}

            {/* Gallery */}
            {post.gallery && post.gallery.length > 0 ? (
              <section className="mt-10 space-y-4">
                <h2 className="font-heading text-2xl font-bold text-neutral">Kitchen Gallery</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {post.gallery.map((item) => (
                    <figure
                      key={item.publicId}
                      className="bg-base-200 border border-base-300 rounded-2xl overflow-hidden"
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
              <section className="mt-10 bg-base-200 border border-base-300 rounded-2xl p-6 space-y-4">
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

            {!isPreview ? (
              <div className="mt-12 rounded-2xl bg-neutral text-neutral-content p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-accent text-xl text-primary">Fresh from Bihar</p>
                  <p className="font-heading text-xl font-bold">
                    Craving handmade Thekua, Tilkut or Nimki?
                  </p>
                </div>
                <Link href="/shop" className="btn btn-primary rounded-full px-6 shrink-0">
                  Explore Tasteiy Kitchen
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </article>
    </>
  );
}
