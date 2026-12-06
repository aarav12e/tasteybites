"use client";

import type { AffiliateLink, BlogGalleryItem, BlogPostDTO, ImageAsset } from "@tasteiy/shared";
import { Edit, Plus, Trash2 } from "lucide-react";
import dynamic from "next/dynamic";
import { useParams } from "next/navigation";
import { FormEvent, useState } from "react";
import useSWR from "swr";
import { AdminShell } from "@/components/admin/AdminShell";
import { CloudinaryUploader } from "@/components/admin/CloudinaryUploader";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";

const RichTextEditor = dynamic(
  () => import("@/components/admin/RichTextEditor").then((m) => m.RichTextEditor),
  { ssr: false, loading: () => <div className="skeleton h-64 w-full rounded-box" /> }
);

export default function AdminBlogsPage() {
  const { adminPath } = useParams<{ adminPath: string }>();

  const { data, isLoading, mutate } = useSWR("/admin/blogs?limit=50", (url) =>
    apiFetch<BlogPostDTO[]>(url, { isAdmin: true })
  );
  const posts = data?.data || [];

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Heritage & Recipes");
  const [tags, setTags] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [publishedAt, setPublishedAt] = useState("");
  const [coverImage, setCoverImage] = useState<ImageAsset | null>(null);
  const [gallery, setGallery] = useState<BlogGalleryItem[]>([]);
  const [affiliateLinks, setAffiliateLinks] = useState<AffiliateLink[]>([]);
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const startNew = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setExcerpt("");
    setContent("<p></p>");
    setCategory("Heritage & Recipes");
    setTags("");
    setStatus("draft");
    setPublishedAt("");
    setCoverImage(null);
    setGallery([]);
    setAffiliateLinks([]);
    setSeoTitle("");
    setSeoDescription("");
    setShowForm(true);
  };

  const startEdit = (b: BlogPostDTO) => {
    setEditingId(b._id);
    setTitle(b.title);
    setSlug(b.slug);
    setExcerpt(b.excerpt);
    setContent(b.content);
    setCategory(b.category);
    setTags((b.tags || []).join(", "));
    setStatus(b.status);
    setPublishedAt(b.publishedAt ? new Date(b.publishedAt).toISOString().slice(0, 16) : "");
    setCoverImage(b.coverImage);
    setGallery(b.gallery || []);
    setAffiliateLinks(b.affiliateLinks || []);
    setSeoTitle(b.seo?.title || "");
    setSeoDescription(b.seo?.description || "");
    setShowForm(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!coverImage) {
      notify.error("Cover image with alt text is required.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title,
        slug: slug || undefined,
        excerpt,
        content,
        category,
        tags: tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        status,
        publishedAt: publishedAt ? new Date(publishedAt).toISOString() : null,
        coverImage,
        gallery,
        affiliateLinks,
        seo: {
          title: seoTitle || undefined,
          description: seoDescription || undefined,
        },
      };

      if (editingId) {
        await apiFetch(`/admin/blogs/${editingId}`, {
          method: "PUT",
          isAdmin: true,
          body: JSON.stringify(payload),
        });
        notify.success("Blog post updated & revalidated!");
      } else {
        await apiFetch("/admin/blogs", {
          method: "POST",
          isAdmin: true,
          body: JSON.stringify(payload),
        });
        notify.success("Blog post created!");
      }
      setShowForm(false);
      await mutate();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Failed to save blog post");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (post: BlogPostDTO) => {
    if (!window.confirm(`Delete "${post.title}" and its Cloudinary media?`)) return;
    try {
      await apiFetch(`/admin/blogs/${post._id}`, { method: "DELETE", isAdmin: true });
      notify.success("Blog post deleted");
      await mutate();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <AdminShell adminPath={adminPath} title="Blog & Affiliate Publishing">
      <div className="flex justify-between items-center">
        <button type="button" onClick={startNew} className="btn btn-primary btn-sm gap-2">
          <Plus className="w-4 h-4" /> Write New Article
        </button>
      </div>

      {showForm ? (
        <form
          onSubmit={handleSave}
          className="bg-base-200 border border-base-300 rounded-box p-6 space-y-5"
        >
          <div className="flex justify-between items-center">
            <h2 className="font-heading text-xl font-bold text-neutral">
              {editingId ? "Edit Blog Post" : "New Blog Post"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="btn btn-ghost btn-sm"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-text text-xs font-medium">Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
            <div>
              <label className="label-text text-xs font-medium">Slug (auto if blank)</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
          </div>

          <div>
            <label className="label-text text-xs font-medium">Excerpt *</label>
            <textarea
              rows={2}
              required
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className="textarea textarea-bordered w-full bg-base-100 mt-1"
            />
          </div>

          <div className="space-y-1">
            <label className="label-text text-xs font-medium">Article Content *</label>
            <RichTextEditor value={content} onChange={setContent} />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-neutral">Cover Image *</p>
            <CloudinaryUploader
              folder="blogs"
              multiple={false}
              images={coverImage ? [coverImage] : []}
              onUploaded={(asset) => setCoverImage(asset)}
              onRemove={() => setCoverImage(null)}
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-neutral">Gallery Photos (optional)</p>
            <CloudinaryUploader
              folder="blogs"
              images={gallery}
              onUploaded={(asset) => setGallery((prev) => [...prev, { ...asset, caption: "" }])}
              onRemove={(publicId) =>
                setGallery((prev) => prev.filter((g) => g.publicId !== publicId))
              }
            />
            {gallery.map((g, idx) => (
              <div key={g.publicId} className="flex gap-2 items-center">
                <span className="text-xs text-neutral/70 w-32 truncate">{g.alt}:</span>
                <input
                  type="text"
                  placeholder="Photo caption..."
                  value={g.caption || ""}
                  onChange={(e) => {
                    const next = [...gallery];
                    next[idx] = { ...g, caption: e.target.value };
                    setGallery(next);
                  }}
                  className="input input-xs input-bordered flex-1 bg-base-100"
                />
              </div>
            ))}
          </div>

          {/* Affiliate Links */}
          <div className="space-y-2 bg-base-100 border border-base-300 rounded-box p-4">
            <div className="flex justify-between items-center">
              <p className="text-xs font-semibold text-neutral">
                Affiliate Links (auto-shows disclosure banner &amp; rel=&quot;sponsored nofollow&quot;)
              </p>
              <button
                type="button"
                onClick={() =>
                  setAffiliateLinks([
                    ...affiliateLinks,
                    { label: "", url: "https://", merchant: "Amazon", imageUrl: "" },
                  ])
                }
                className="btn btn-xs btn-outline"
              >
                + Add Affiliate Link
              </button>
            </div>
            {affiliateLinks.map((link, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-4 gap-2 items-center">
                <input
                  type="text"
                  placeholder="Label (e.g. Brass Press)"
                  value={link.label}
                  onChange={(e) => {
                    const next = [...affiliateLinks];
                    next[idx] = { ...link, label: e.target.value };
                    setAffiliateLinks(next);
                  }}
                  className="input input-xs input-bordered"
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
                  className="input input-xs input-bordered"
                />
                <input
                  type="text"
                  placeholder="Merchant"
                  value={link.merchant}
                  onChange={(e) => {
                    const next = [...affiliateLinks];
                    next[idx] = { ...link, merchant: e.target.value };
                    setAffiliateLinks(next);
                  }}
                  className="input input-xs input-bordered"
                />
                <button
                  type="button"
                  onClick={() => setAffiliateLinks(affiliateLinks.filter((_, i) => i !== idx))}
                  className="btn btn-xs btn-ghost text-error"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="label-text text-xs font-medium">Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
            <div>
              <label className="label-text text-xs font-medium">Tags (comma separated)</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
            <div>
              <label className="label-text text-xs font-medium">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "draft" | "published")}
                className="select select-bordered w-full bg-base-100 mt-1"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <div>
              <label className="label-text text-xs font-medium">Schedule Publish (optional)</label>
              <input
                type="datetime-local"
                value={publishedAt}
                onChange={(e) => setPublishedAt(e.target.value)}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label-text text-xs font-medium">SEO Title</label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
            <div>
              <label className="label-text text-xs font-medium">SEO Description</label>
              <input
                type="text"
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn btn-primary">
            {saving ? "Publishing..." : editingId ? "Update Article" : "Save Article"}
          </button>
        </form>
      ) : null}

      {isLoading ? (
        <TableSkeleton rows={5} cols={4} />
      ) : (
        <div className="overflow-x-auto bg-base-200 border border-base-300 rounded-box">
          <table className="table">
            <thead>
              <tr>
                <th>Article</th>
                <th>Category</th>
                <th>Status</th>
                <th>Reading Time</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post._id}>
                  <td>
                    <p className="font-semibold">{post.title}</p>
                    <p className="text-xs text-neutral/70">{post.slug}</p>
                  </td>
                  <td>{post.category}</td>
                  <td>
                    <span
                      className={`badge badge-sm ${
                        post.status === "published" ? "bg-accent text-white" : "bg-base-300"
                      }`}
                    >
                      {post.status}
                    </span>
                  </td>
                  <td className="text-xs">{post.readingTime} min</td>
                  <td className="text-right space-x-1">
                    <button
                      type="button"
                      onClick={() => startEdit(post)}
                      className="btn btn-xs btn-ghost"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(post)}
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
    </AdminShell>
  );
}
