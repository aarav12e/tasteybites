"use client";

import {
  calculateReadingTime,
  slugify,
  type AffiliateLink,
  type BlogGalleryItem,
  type BlogPostDTO,
  type ImageAsset,
} from "@tasteiy/shared";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Edit,
  ExternalLink,
  Eye,
  PenLine,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import useSWR from "swr";
import { AdminShell } from "@/components/admin/AdminShell";
import { CloudinaryUploader } from "@/components/admin/CloudinaryUploader";
import { BlogArticleView } from "@/components/blog/BlogArticleView";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { apiFetch } from "@/lib/api";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary";
import { notify } from "@/lib/notify";

const RichTextEditor = dynamic(
  () => import("@/components/admin/RichTextEditor").then((m) => m.RichTextEditor),
  { ssr: false, loading: () => <div className="skeleton h-[460px] w-full rounded-2xl" /> }
);

const TOPIC_OPTIONS = [
  "Heritage & Recipes",
  "Snack History",
  "Ingredient Stories",
  "Food Culture",
] as const;

const COVER_PRESETS: ImageAsset[] = [
  {
    url: "/images/heritage-spread.jpg",
    publicId: "tasteiy-preset-heritage-spread",
    alt: "Assorted traditional handmade Bihari snacks arranged on brass platters",
  },
  {
    url: "/images/hero-thekua-red.jpg",
    publicId: "tasteiy-preset-hero-thekua",
    alt: "Crispy golden Desi Ghee Thekua fresh from Tasteiy Kitchen",
  },
  {
    url: "/images/thekua.jpg",
    publicId: "tasteiy-preset-thekua",
    alt: "Hand-stamped Bihari wheat and jaggery Thekua",
  },
  {
    url: "/images/pedakiya.jpg",
    publicId: "tasteiy-preset-pedakiya",
    alt: "Traditional khoya and coconut stuffed Bihari Pedakiya gujiya",
  },
  {
    url: "/images/tilkut-lai.jpg",
    publicId: "tasteiy-preset-tilkut-lai",
    alt: "Roasted sesame Gaya Tilkut and crisp Murmura Lai",
  },
  {
    url: "/images/malpua-pua.jpg",
    publicId: "tasteiy-preset-malpua-pua",
    alt: "Saffron cardamom Malpua and festive Bihari Pua",
  },
  {
    url: "/images/nimki-sev.jpg",
    publicId: "tasteiy-preset-nimki-sev",
    alt: "Crunchy Ajwain Nimki and Masala Besan Sev tea-time platter",
  },
];

function toLocalDatetimeInput(iso?: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const offsetMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

function stripHtmlText(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export default function AdminBlogsPage() {
  const { adminPath } = useParams<{ adminPath: string }>();

  const { data, isLoading, mutate } = useSWR("/admin/blogs?limit=50", (url) =>
    apiFetch<BlogPostDTO[]>(url, { isAdmin: true })
  );
  const posts = useMemo(() => data?.data || [], [data]);

  // List filter state
  const [listSearch, setListSearch] = useState("");
  const [listStatus, setListStatus] = useState<"all" | "published" | "draft">("all");

  // Studio editor state
  const [showStudio, setShowStudio] = useState(false);
  const [studioTab, setStudioTab] = useState<"write" | "preview">("write");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("<p></p>");
  const [category, setCategory] = useState("Heritage & Recipes");
  const [tagList, setTagList] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [publishedAt, setPublishedAt] = useState("");
  const [coverImage, setCoverImage] = useState<ImageAsset | null>(null);
  const [gallery, setGallery] = useState<BlogGalleryItem[]>([]);
  const [affiliateLinks, setAffiliateLinks] = useState<AffiliateLink[]>([]);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const computedSlug = useMemo(
    () => (slug.trim() ? slugify(slug) : slugify(title)),
    [slug, title]
  );

  const filteredPosts = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    return posts.filter((p) => {
      if (listStatus !== "all" && p.status !== listStatus) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
      );
    });
  }, [posts, listSearch, listStatus]);

  const publishedCount = useMemo(
    () => posts.filter((p) => p.status === "published").length,
    [posts]
  );
  const draftCount = posts.length - publishedCount;

  const startNew = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setSlugManuallyEdited(false);
    setExcerpt("");
    setContent("<p></p>");
    setCategory("Heritage & Recipes");
    setTagList([]);
    setTagInput("");
    setStatus("draft");
    setPublishedAt("");
    setCoverImage(null);
    setGallery([]);
    setAffiliateLinks([]);
    setSeoTitle("");
    setSeoDescription("");
    setStudioTab("write");
    setShowStudio(true);
  };

  const startEdit = (b: BlogPostDTO) => {
    setEditingId(b._id);
    setTitle(b.title);
    setSlug(b.slug);
    setSlugManuallyEdited(true);
    setExcerpt(b.excerpt);
    setContent(b.content || "<p></p>");
    setCategory(b.category);
    setTagList(b.tags || []);
    setTagInput("");
    setStatus(b.status);
    setPublishedAt(toLocalDatetimeInput(b.publishedAt));
    setCoverImage(b.coverImage);
    setGallery(b.gallery || []);
    setAffiliateLinks(b.affiliateLinks || []);
    setSeoTitle(b.seo?.title || "");
    setSeoDescription(b.seo?.description || "");
    setStudioTab("write");
    setShowStudio(true);
  };

  const addTag = (raw: string) => {
    const items = raw
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length >= 1 && t.length <= 40);
    if (items.length === 0) return;
    setTagList((prev) => Array.from(new Set([...prev, ...items])).slice(0, 15));
    setTagInput("");
  };

  const handleSave = async (targetStatus: "draft" | "published") => {
    const trimmedTitle = title.trim();
    const trimmedExcerpt = excerpt.trim();
    const plainBody = stripHtmlText(content);

    if (trimmedTitle.length < 4) {
      notify.error("Headline must be at least 4 characters long.");
      return;
    }
    if (trimmedExcerpt.length < 10) {
      notify.error("Summary / Excerpt must be at least 10 characters long.");
      return;
    }
    if (plainBody.length < 10 || content.trim().length < 20) {
      notify.error("Please write a bit more article content before saving (at least 20 characters).");
      return;
    }
    if (!coverImage || !coverImage.url || coverImage.alt.trim().length < 2) {
      notify.error("Please upload or choose a cover image with alt text.");
      return;
    }

    const cleanedAffiliates = affiliateLinks.filter(
      (l) => l.label.trim() && l.merchant.trim() && /^https?:\/\/.+/i.test(l.url.trim())
    );
    const hasIncompleteAffiliate = affiliateLinks.some(
      (l) =>
        (l.label.trim() || (l.url.trim() && l.url.trim() !== "https://")) &&
        (!l.label.trim() || !l.merchant.trim() || !/^https?:\/\/.+/i.test(l.url.trim()))
    );
    if (hasIncompleteAffiliate) {
      notify.error("Complete or remove incomplete affiliate link rows before saving.");
      return;
    }

    const finalTags = tagInput.trim()
      ? Array.from(new Set([...tagList, tagInput.trim()])).slice(0, 15)
      : tagList;

    const cleanSlug = computedSlug.length >= 2 ? computedSlug : undefined;

    setStatus(targetStatus);
    setSaving(true);
    try {
      const payload = {
        title: trimmedTitle,
        slug: cleanSlug,
        excerpt: trimmedExcerpt,
        content,
        category: category.trim() || "Heritage & Recipes",
        tags: finalTags,
        status: targetStatus,
        publishedAt: publishedAt ? new Date(publishedAt).toISOString() : null,
        coverImage: {
          ...coverImage,
          alt: coverImage.alt.trim(),
        },
        gallery,
        affiliateLinks: cleanedAffiliates,
        seo: {
          title: seoTitle.trim() || undefined,
          description: seoDescription.trim() || undefined,
        },
      };

      if (editingId) {
        await apiFetch(`/admin/blogs/${editingId}`, {
          method: "PUT",
          isAdmin: true,
          body: JSON.stringify(payload),
        });
        notify.success(
          targetStatus === "published"
            ? "Article published & live page updated!"
            : "Draft changes saved!"
        );
      } else {
        await apiFetch("/admin/blogs", {
          method: "POST",
          isAdmin: true,
          body: JSON.stringify(payload),
        });
        notify.success(
          targetStatus === "published" ? "Article published live!" : "Draft saved!"
        );
      }
      setShowStudio(false);
      await mutate();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Failed to save blog post");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (post: BlogPostDTO) => {
    if (!window.confirm(`Delete "${post.title}"? This will also remove uploaded media.`)) return;
    try {
      await apiFetch(`/admin/blogs/${post._id}`, { method: "DELETE", isAdmin: true });
      notify.success("Blog post deleted");
      await mutate();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const previewPost: BlogPostDTO = useMemo(
    () => ({
      _id: editingId || "preview",
      title: title.trim() || "Untitled Heritage Story",
      slug: computedSlug || "untitled-story",
      excerpt: excerpt.trim(),
      content: content || "<p>Start writing to preview your article...</p>",
      coverImage: coverImage || { url: "", publicId: "preview", alt: title || "Cover preview" },
      gallery,
      affiliateLinks: affiliateLinks.filter((l) => l.label.trim() && l.url.trim()),
      tags: tagList,
      category: category || "Heritage & Recipes",
      status,
      publishedAt: publishedAt
        ? new Date(publishedAt).toISOString()
        : new Date().toISOString(),
      readingTime: calculateReadingTime(content || ""),
      seo: {
        title: seoTitle.trim() || undefined,
        description: seoDescription.trim() || undefined,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }),
    [
      editingId,
      title,
      computedSlug,
      excerpt,
      content,
      coverImage,
      gallery,
      affiliateLinks,
      tagList,
      category,
      status,
      publishedAt,
      seoTitle,
      seoDescription,
    ]
  );

  return (
    <AdminShell adminPath={adminPath} title="Blog & Journal Studio">
      {showStudio ? (
        <div className="space-y-6 pb-20">
          {/* Sticky Publishing Top Bar */}
          <div className="sticky top-14 lg:top-0 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-base-200/95 backdrop-blur border border-base-300 px-4 py-3 shadow-sm">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowStudio(false)}
                className="btn btn-sm btn-ghost gap-1.5 rounded-xl"
              >
                <ArrowLeft className="w-4 h-4" /> All Articles
              </button>
              <span
                className={`badge badge-sm font-medium ${
                  status === "published" ? "bg-accent text-white border-none" : "bg-base-300"
                }`}
              >
                {status === "published" ? "Published" : "Draft"}
              </span>
              <span className="hidden sm:inline text-xs text-neutral/70">
                ~{previewPost.readingTime} min read
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="join bg-base-100 border border-base-300 rounded-xl p-0.5">
                <button
                  type="button"
                  onClick={() => setStudioTab("write")}
                  className={`btn btn-xs h-7 min-h-0 rounded-lg gap-1.5 ${
                    studioTab === "write" ? "btn-primary" : "btn-ghost"
                  }`}
                >
                  <PenLine className="w-3.5 h-3.5" /> Write
                </button>
                <button
                  type="button"
                  onClick={() => setStudioTab("preview")}
                  className={`btn btn-xs h-7 min-h-0 rounded-lg gap-1.5 ${
                    studioTab === "preview" ? "btn-primary" : "btn-ghost"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" /> Preview
                </button>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave("draft")}
                className="btn btn-sm btn-outline rounded-xl"
              >
                {saving && status === "draft" ? "Saving..." : "Save Draft"}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave("published")}
                className="btn btn-sm btn-primary rounded-xl gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                {saving && status === "published"
                  ? "Publishing..."
                  : editingId
                    ? "Publish Update"
                    : "Publish Live"}
              </button>
            </div>
          </div>

          {studioTab === "preview" ? (
            <div className="bg-base-100 border border-base-300 rounded-[2rem] p-5 sm:p-10 shadow-sm">
              <div className="mb-6 pb-4 border-b border-base-300 flex items-center justify-between text-xs text-neutral/70">
                <span>Reader View Preview — exactly how visitors see this story on /blog</span>
                <button
                  type="button"
                  onClick={() => setStudioTab("write")}
                  className="text-secondary font-semibold hover:underline"
                >
                  Back to Editor
                </button>
              </div>
              <BlogArticleView post={previewPost} isPreview />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Writing Canvas */}
              <div className="lg:col-span-8 space-y-5">
                <div className="bg-base-100 border border-base-300 rounded-2xl p-5 sm:p-7 space-y-4 shadow-sm">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary block">
                      Article Headline *
                    </label>
                    <textarea
                      rows={2}
                      value={title}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\r?\n/g, " ");
                        setTitle(val);
                        if (!slugManuallyEdited) {
                          setSlug(slugify(val));
                        }
                      }}
                      placeholder="e.g. Why Sun-Jaggery Makes Chhath Thekua Unforgettable"
                      className="w-full resize-none bg-transparent font-heading text-2xl sm:text-3xl font-bold leading-snug text-neutral placeholder:text-neutral/30 focus:outline-none border-b border-transparent focus:border-base-300 pb-1"
                    />
                  </div>

                  {/* Slug Bar */}
                  <div className="flex items-center gap-1.5 text-xs bg-base-200/70 border border-base-300 rounded-xl px-3 py-2 min-w-0">
                    <span className="text-neutral/60 font-mono shrink-0">tasteiy.com/blog/</span>
                    <input
                      type="text"
                      value={slug}
                      onChange={(e) => {
                        setSlugManuallyEdited(true);
                        setSlug(e.target.value);
                      }}
                      onBlur={() => setSlug(computedSlug)}
                      placeholder={computedSlug || "auto-generated-from-headline"}
                      className="flex-1 min-w-0 bg-transparent font-mono text-neutral focus:outline-none truncate"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setSlugManuallyEdited(false);
                        setSlug(slugify(title));
                      }}
                      className="text-[11px] text-secondary font-semibold hover:underline shrink-0 pl-2"
                    >
                      Auto-sync
                    </button>
                  </div>

                  {/* Lead Summary / Excerpt */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <label className="font-medium text-neutral/80">
                        Subtitle / Lead Summary *
                      </label>
                      <span
                        className={`${
                          excerpt.trim().length >= 10 ? "text-accent" : "text-neutral/55"
                        }`}
                      >
                        {excerpt.length}/400
                      </span>
                    </div>
                    <textarea
                      rows={2}
                      maxLength={400}
                      value={excerpt}
                      onChange={(e) => setExcerpt(e.target.value)}
                      placeholder="Write a compelling 1-2 sentence hook shown on journal cards and article headers..."
                      className="textarea textarea-bordered w-full bg-base-100 font-prose text-sm sm:text-base leading-relaxed"
                    />
                  </div>
                </div>

                {/* Rich Text Story Canvas */}
                <RichTextEditor value={content} onChange={setContent} />
              </div>

              {/* Right Publishing Sidebar */}
              <aside className="lg:col-span-4 space-y-5">
                {/* Publishing Metadata */}
                <div className="bg-base-200/85 border border-base-300 rounded-2xl p-5 space-y-4">
                  <h2 className="font-heading text-lg font-bold text-neutral">Publishing Details</h2>

                  <div>
                    <label className="label-text text-xs font-medium">Topic / Category</label>
                    <select
                      value={
                        TOPIC_OPTIONS.includes(category as (typeof TOPIC_OPTIONS)[number])
                          ? category
                          : "__custom"
                      }
                      onChange={(e) => {
                        if (e.target.value === "__custom") {
                          setCategory("");
                        } else {
                          setCategory(e.target.value);
                        }
                      }}
                      className="select select-sm select-bordered w-full bg-base-100 mt-1"
                    >
                      {TOPIC_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                      <option value="__custom">Custom topic...</option>
                    </select>
                    {!TOPIC_OPTIONS.includes(category as (typeof TOPIC_OPTIONS)[number]) ? (
                      <input
                        type="text"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="Enter custom category"
                        className="input input-sm input-bordered w-full bg-base-100 mt-2"
                      />
                    ) : null}
                  </div>

                  <div>
                    <label className="label-text text-xs font-medium">
                      Schedule Publish Date (optional)
                    </label>
                    <input
                      type="datetime-local"
                      value={publishedAt}
                      onChange={(e) => setPublishedAt(e.target.value)}
                      className="input input-sm input-bordered w-full bg-base-100 mt-1"
                    />
                  </div>

                  {/* Interactive Tag Chips */}
                  <div className="space-y-2">
                    <label className="label-text text-xs font-medium">
                      Tags ({tagList.length}/15)
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === ",") {
                            e.preventDefault();
                            addTag(tagInput);
                          }
                        }}
                        placeholder="Add tag & press Enter..."
                        className="input input-sm input-bordered flex-1 bg-base-100"
                      />
                      <button
                        type="button"
                        onClick={() => addTag(tagInput)}
                        className="btn btn-sm btn-outline"
                      >
                        Add
                      </button>
                    </div>
                    {tagList.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {tagList.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-base-100 border border-base-300 text-xs"
                          >
                            #{tag}
                            <button
                              type="button"
                              onClick={() => setTagList(tagList.filter((t) => t !== tag))}
                              aria-label={`Remove ${tag}`}
                              className="text-neutral/55 hover:text-error"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>

                {/* Cover Photo Card */}
                <div className="bg-base-200/85 border border-base-300 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-lg font-bold text-neutral">Cover Image *</h2>
                    {coverImage ? (
                      <span className="text-[11px] font-medium text-accent">Ready</span>
                    ) : null}
                  </div>

                  <CloudinaryUploader
                    folder="blogs"
                    multiple={false}
                    compact
                    images={coverImage ? [coverImage] : []}
                    onUploaded={(asset) => setCoverImage(asset)}
                    onRemove={() => setCoverImage(null)}
                  />

                  {coverImage ? (
                    <div>
                      <label className="label-text text-[11px] font-medium block">
                        Cover Alt / Caption
                      </label>
                      <input
                        type="text"
                        value={coverImage.alt}
                        onChange={(e) =>
                          setCoverImage({ ...coverImage, alt: e.target.value })
                        }
                        className="input input-xs input-bordered w-full bg-base-100 mt-1"
                      />
                    </div>
                  ) : null}

                  <div className="space-y-2 pt-1">
                    <p className="text-[11px] font-medium text-neutral/75 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-secondary shrink-0" />
                      <span>Quick Tasteiy Kitchen Artwork</span>
                    </p>
                    <div className="grid grid-cols-4 gap-2">
                      {COVER_PRESETS.map((preset) => (
                        <button
                          key={preset.publicId}
                          type="button"
                          onClick={() => setCoverImage(preset)}
                          title={preset.alt}
                          className={`relative aspect-[4/3] w-full rounded-lg overflow-hidden border-2 transition-all ${
                            coverImage?.url === preset.url
                              ? "border-primary ring-2 ring-primary/35"
                              : "border-base-300 opacity-85 hover:opacity-100"
                          }`}
                        >
                          <Image
                            src={preset.url}
                            alt={preset.alt}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Collapsible Extras: Gallery, Affiliates, SEO */}
                <details className="group bg-base-200/85 border border-base-300 rounded-2xl p-4">
                  <summary className="flex items-center justify-between cursor-pointer select-none list-none font-heading font-bold text-sm text-neutral [&::-webkit-details-marker]:hidden">
                    <span>Kitchen Gallery Photos ({gallery.length})</span>
                    <ChevronDown className="w-4 h-4 text-neutral/60 group-open:rotate-180 transition-transform" />
                  </summary>
                  <div className="pt-3 space-y-2">
                    <CloudinaryUploader
                      folder="blogs"
                      compact
                      images={gallery}
                      onUploaded={(asset) =>
                        setGallery((prev) => [...prev, { ...asset, caption: "" }])
                      }
                      onRemove={(publicId) =>
                        setGallery((prev) => prev.filter((g) => g.publicId !== publicId))
                      }
                    />
                    {gallery.map((g, idx) => (
                      <input
                        key={g.publicId}
                        type="text"
                        placeholder={`Caption for "${g.alt}"`}
                        value={g.caption || ""}
                        onChange={(e) => {
                          const next = [...gallery];
                          next[idx] = { ...g, caption: e.target.value };
                          setGallery(next);
                        }}
                        className="input input-xs input-bordered w-full bg-base-100"
                      />
                    ))}
                  </div>
                </details>

                <details className="group bg-base-200/85 border border-base-300 rounded-2xl p-4">
                  <summary className="flex items-center justify-between cursor-pointer select-none list-none font-heading font-bold text-sm text-neutral [&::-webkit-details-marker]:hidden">
                    <span>Affiliate Links ({affiliateLinks.length})</span>
                    <ChevronDown className="w-4 h-4 text-neutral/60 group-open:rotate-180 transition-transform" />
                  </summary>
                  <div className="pt-3 space-y-3">
                    <button
                      type="button"
                      onClick={() =>
                        setAffiliateLinks([
                          ...affiliateLinks,
                          { label: "", url: "https://", merchant: "Amazon", imageUrl: "" },
                        ])
                      }
                      className="btn btn-xs btn-outline w-full"
                    >
                      + Add Affiliate Link
                    </button>
                    {affiliateLinks.map((link, idx) => (
                      <div
                        key={idx}
                        className="bg-base-100 border border-base-300 rounded-xl p-2.5 space-y-1.5"
                      >
                        <input
                          type="text"
                          placeholder="Label (e.g. Brass Thekua Mould)"
                          value={link.label}
                          onChange={(e) => {
                            const next = [...affiliateLinks];
                            next[idx] = { ...link, label: e.target.value };
                            setAffiliateLinks(next);
                          }}
                          className="input input-xs input-bordered w-full"
                        />
                        <input
                          type="url"
                          placeholder="https://..."
                          value={link.url}
                          onChange={(e) => {
                            const next = [...affiliateLinks];
                            next[idx] = { ...link, url: e.target.value };
                            setAffiliateLinks(next);
                          }}
                          className="input input-xs input-bordered w-full"
                        />
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            placeholder="Merchant"
                            value={link.merchant}
                            onChange={(e) => {
                              const next = [...affiliateLinks];
                              next[idx] = { ...link, merchant: e.target.value };
                              setAffiliateLinks(next);
                            }}
                            className="input input-xs input-bordered flex-1"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setAffiliateLinks(affiliateLinks.filter((_, i) => i !== idx))
                            }
                            className="btn btn-xs btn-ghost text-error"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </details>

                <details className="group bg-base-200/85 border border-base-300 rounded-2xl p-4">
                  <summary className="flex items-center justify-between cursor-pointer select-none list-none font-heading font-bold text-sm text-neutral [&::-webkit-details-marker]:hidden">
                    <span>SEO &amp; Google Search Preview</span>
                    <ChevronDown className="w-4 h-4 text-neutral/60 group-open:rotate-180 transition-transform" />
                  </summary>
                  <div className="pt-3 space-y-3">
                    <div className="rounded-xl bg-base-100 border border-base-300 p-3 space-y-1 text-left">
                      <p className="text-[11px] text-accent truncate">
                        https://www.tasteiy.com/blog/{computedSlug || "your-article-slug"}
                      </p>
                      <p className="text-sm font-semibold text-[#1a0dab] line-clamp-1">
                        {seoTitle.trim() || title.trim() || "Your Article Headline | Tasteiy"}
                      </p>
                      <p className="text-xs text-neutral/75 line-clamp-2">
                        {seoDescription.trim() ||
                          excerpt.trim() ||
                          "Article summary snippet shown in Google search results..."}
                      </p>
                    </div>
                    <input
                      type="text"
                      value={seoTitle}
                      onChange={(e) => setSeoTitle(e.target.value)}
                      placeholder="Custom SEO Title (max 120 chars)"
                      maxLength={120}
                      className="input input-xs input-bordered w-full bg-base-100"
                    />
                    <textarea
                      rows={2}
                      value={seoDescription}
                      onChange={(e) => setSeoDescription(e.target.value)}
                      placeholder="Custom Meta Description (max 320 chars)"
                      maxLength={320}
                      className="textarea textarea-xs textarea-bordered w-full bg-base-100"
                    />
                  </div>
                </details>
              </aside>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Articles Overview & Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-3 py-1 rounded-full bg-base-200 border border-base-300 font-medium">
                {posts.length} Total
              </span>
              <span className="px-3 py-1 rounded-full bg-accent/15 text-accent font-medium">
                {publishedCount} Published
              </span>
              <span className="px-3 py-1 rounded-full bg-base-200 border border-base-300 text-neutral/75">
                {draftCount} Drafts
              </span>
            </div>

            <button
              type="button"
              onClick={startNew}
              className="btn btn-primary btn-sm rounded-xl gap-2 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" /> Write New Article
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 bg-base-200 border border-base-300 rounded-2xl p-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-neutral/50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={listSearch}
                onChange={(e) => setListSearch(e.target.value)}
                placeholder="Search by headline, topic, or slug..."
                className="input input-sm input-bordered w-full pl-9 bg-base-100"
              />
            </div>
            <div className="join">
              {(["all", "published", "draft"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setListStatus(tab)}
                  className={`btn btn-xs join-item capitalize ${
                    listStatus === tab ? "btn-primary" : "btn-ghost bg-base-100"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <TableSkeleton rows={5} cols={4} />
          ) : filteredPosts.length === 0 ? (
            <div className="bg-base-200 border border-base-300 rounded-2xl p-10 text-center space-y-3">
              <p className="font-heading text-xl text-neutral">No blog articles yet</p>
              <p className="text-xs text-neutral/70">
                Start writing your first heritage snack story or recipe guide.
              </p>
              <button
                type="button"
                onClick={startNew}
                className="btn btn-primary btn-sm rounded-xl gap-1.5"
              >
                <Plus className="w-4 h-4" /> Write First Article
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto bg-base-200 border border-base-300 rounded-2xl">
              <table className="table">
                <thead>
                  <tr>
                    <th>Article</th>
                    <th>Topic</th>
                    <th>Status</th>
                    <th>Read Time</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPosts.map((post) => (
                    <tr key={post._id} className="hover:bg-base-100/60">
                      <td>
                        <div className="flex items-center gap-3 min-w-[240px]">
                          <div className="relative w-14 h-10 rounded-lg overflow-hidden bg-base-300 border border-base-300 shrink-0">
                            {post.coverImage?.url ? (
                              <Image
                                src={optimizeCloudinaryUrl(post.coverImage.url, 200)}
                                alt={post.coverImage.alt || post.title}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            ) : null}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-neutral truncate max-w-md">
                              {post.title}
                            </p>
                            <p className="text-xs text-neutral/65 font-mono truncate max-w-md">
                              /blog/{post.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="text-xs">{post.category}</td>
                      <td>
                        <span
                          className={`badge badge-sm ${
                            post.status === "published"
                              ? "bg-accent text-white border-none"
                              : "bg-base-300 text-neutral"
                          }`}
                        >
                          {post.status}
                        </span>
                      </td>
                      <td className="text-xs whitespace-nowrap">{post.readingTime} min</td>
                      <td className="text-right whitespace-nowrap space-x-1">
                        {post.status === "published" ? (
                          <Link
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="View live post"
                            className="btn btn-xs btn-ghost"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => startEdit(post)}
                          title="Edit article"
                          className="btn btn-xs btn-ghost"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(post)}
                          title="Delete article"
                          className="btn btn-xs btn-ghost text-error"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
