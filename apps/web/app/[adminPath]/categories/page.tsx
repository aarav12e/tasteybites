"use client";

import { slugify, type CategoryDTO, type ImageAsset } from "@tasteiy/shared";
import { Edit, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import useSWR from "swr";
import { AdminShell } from "@/components/admin/AdminShell";
import { CloudinaryUploader } from "@/components/admin/CloudinaryUploader";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { apiFetch } from "@/lib/api";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary";
import { notify } from "@/lib/notify";

export default function AdminCategoriesPage() {
  const { adminPath } = useParams<{ adminPath: string }>();

  const { data, isLoading, mutate } = useSWR("/admin/categories", (url) =>
    apiFetch<CategoryDTO[]>(url, { isAdmin: true })
  );
  const categories = useMemo(() => data?.data || [], [data]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManual, setSlugManual] = useState(false);
  const [description, setDescription] = useState("");
  const [order, setOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [image, setImage] = useState<ImageAsset | null>(null);
  const [saving, setSaving] = useState(false);

  const computedSlug = useMemo(
    () => (slug.trim() ? slugify(slug) : slugify(name)),
    [slug, name]
  );

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setSlugManual(false);
    setDescription("");
    setOrder(0);
    setIsActive(true);
    setImage(null);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanSlug = computedSlug.length >= 2 ? computedSlug : undefined;
      const payload = {
        name: name.trim(),
        slug: cleanSlug,
        description: description.trim(),
        order: Number(order),
        isActive,
        image,
      };
      if (editingId) {
        await apiFetch(`/admin/categories/${editingId}`, {
          method: "PUT",
          isAdmin: true,
          body: JSON.stringify(payload),
        });
        notify.success("Category updated");
      } else {
        await apiFetch("/admin/categories", {
          method: "POST",
          isAdmin: true,
          body: JSON.stringify(payload),
        });
        notify.success("Category created");
      }
      resetForm();
      await mutate();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Failed to save category");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: CategoryDTO) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await apiFetch(`/admin/categories/${cat._id}`, { method: "DELETE", isAdmin: true });
      notify.success("Category deleted");
      await mutate();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Cannot delete category");
    }
  };

  return (
    <AdminShell adminPath={adminPath} title="Categories">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 bg-base-200/85 border border-base-300 rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex justify-between items-center gap-2">
            <h2 className="font-heading text-xl font-bold text-neutral">
              {editingId ? "Edit Category" : "Create Category"}
            </h2>
            {editingId ? (
              <button type="button" onClick={resetForm} className="btn btn-xs btn-ghost">
                Cancel Edit
              </button>
            ) : null}
          </div>

          <div>
            <label className="label-text text-xs font-medium block">Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                const val = e.target.value;
                setName(val);
                if (!slugManual) {
                  setSlug(slugify(val));
                }
              }}
              placeholder="e.g. Festive Sweets"
              className="input input-bordered w-full bg-base-100 mt-1"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <div className="flex items-center justify-between">
                <label className="label-text text-xs font-medium">Slug</label>
                <button
                  type="button"
                  onClick={() => {
                    setSlugManual(false);
                    setSlug(slugify(name));
                  }}
                  className="text-[11px] text-secondary hover:underline"
                >
                  Auto-sync
                </button>
              </div>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugManual(true);
                  setSlug(e.target.value);
                }}
                onBlur={() => setSlug(computedSlug)}
                placeholder={computedSlug || "festive-sweets"}
                className="input input-bordered w-full bg-base-100 mt-1 font-mono text-xs"
              />
            </div>
            <div>
              <label className="label-text text-xs font-medium block">Order</label>
              <input
                type="number"
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
          </div>

          <div>
            <label className="label-text text-xs font-medium block">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief tagline for category cards"
              className="input input-bordered w-full bg-base-100 mt-1"
            />
          </div>

          <CloudinaryUploader
            folder="categories"
            multiple={false}
            compact
            images={image ? [image] : []}
            onUploaded={(asset) => setImage(asset)}
            onRemove={() => setImage(null)}
          />

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-sm">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="checkbox checkbox-sm checkbox-primary"
              />
              Active
            </label>
            <button type="submit" disabled={saving} className="btn btn-primary btn-sm rounded-xl gap-1.5">
              <Plus className="w-4 h-4" />
              {saving ? "Saving..." : editingId ? "Update Category" : "Add Category"}
            </button>
          </div>
        </form>

        {/* Right Table */}
        <div className="lg:col-span-7">
          {isLoading ? (
            <TableSkeleton rows={4} cols={4} />
          ) : categories.length === 0 ? (
            <div className="bg-base-200 border border-base-300 rounded-2xl p-10 text-center text-sm text-neutral/70">
              No categories yet. Create your first snack category on the left.
            </div>
          ) : (
            <div className="overflow-x-auto bg-base-200 border border-base-300 rounded-2xl">
              <table className="table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat) => (
                    <tr key={cat._id} className="hover:bg-base-100/60">
                      <td className="font-mono text-xs">{cat.order}</td>
                      <td>
                        <div className="flex items-center gap-3 min-w-[180px]">
                          <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-base-300 border border-base-300 shrink-0">
                            {cat.image?.url ? (
                              <Image
                                src={optimizeCloudinaryUrl(cat.image.url, 150)}
                                alt={cat.image.alt || cat.name}
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            ) : null}
                          </div>
                          <div>
                            <p className="font-semibold text-neutral">{cat.name}</p>
                            <p className="text-xs text-neutral/65 font-mono">/{cat.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          className={`badge badge-sm border-none ${
                            cat.isActive ? "bg-accent text-white" : "bg-base-300 text-neutral"
                          }`}
                        >
                          {cat.isActive ? "Active" : "Hidden"}
                        </span>
                      </td>
                      <td className="text-right whitespace-nowrap space-x-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(cat._id);
                            setName(cat.name);
                            setSlug(cat.slug);
                            setSlugManual(true);
                            setDescription(cat.description || "");
                            setOrder(cat.order);
                            setIsActive(cat.isActive);
                            setImage(cat.image || null);
                          }}
                          className="btn btn-xs btn-ghost"
                          aria-label={`Edit ${cat.name}`}
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cat)}
                          className="btn btn-xs btn-ghost text-error"
                          aria-label={`Delete ${cat.name}`}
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
      </div>
    </AdminShell>
  );
}
