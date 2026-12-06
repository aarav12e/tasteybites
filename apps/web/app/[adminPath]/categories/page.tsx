"use client";

import type { CategoryDTO, ImageAsset } from "@tasteiy/shared";
import { Edit, Plus, Trash2 } from "lucide-react";
import { useParams } from "next/navigation";
import { FormEvent, useState } from "react";
import useSWR from "swr";
import { AdminShell } from "@/components/admin/AdminShell";
import { CloudinaryUploader } from "@/components/admin/CloudinaryUploader";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";

export default function AdminCategoriesPage() {
  const { adminPath } = useParams<{ adminPath: string }>();

  const { data, isLoading, mutate } = useSWR("/admin/categories", (url) =>
    apiFetch<CategoryDTO[]>(url, { isAdmin: true })
  );
  const categories = data?.data || [];

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [order, setOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [image, setImage] = useState<ImageAsset | null>(null);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setDescription("");
    setOrder(0);
    setIsActive(true);
    setImage(null);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name,
        slug: slug || undefined,
        description,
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
      <form
        onSubmit={handleSave}
        className="bg-base-200 border border-base-300 rounded-box p-6 space-y-4"
      >
        <div className="flex justify-between items-center">
          <h2 className="font-heading text-xl font-bold text-neutral">
            {editingId ? "Edit Category" : "Create Category"}
          </h2>
          {editingId ? (
            <button type="button" onClick={resetForm} className="btn btn-xs btn-ghost">
              Cancel Edit
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="label-text text-xs font-medium">Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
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
          <div>
            <label className="label-text text-xs font-medium">Display Order</label>
            <input
              type="number"
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
              className="input input-bordered w-full bg-base-100 mt-1"
            />
          </div>
        </div>

        <div>
          <label className="label-text text-xs font-medium">Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input input-bordered w-full bg-base-100 mt-1"
          />
        </div>

        <CloudinaryUploader
          folder="categories"
          multiple={false}
          images={image ? [image] : []}
          onUploaded={(asset) => setImage(asset)}
          onRemove={() => setImage(null)}
        />

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer text-sm">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="checkbox checkbox-sm checkbox-primary"
            />
            Active
          </label>
          <button type="submit" disabled={saving} className="btn btn-primary btn-sm gap-1.5">
            <Plus className="w-4 h-4" />
            {saving ? "Saving..." : editingId ? "Update Category" : "Add Category"}
          </button>
        </div>
      </form>

      {isLoading ? (
        <TableSkeleton rows={4} cols={4} />
      ) : (
        <div className="overflow-x-auto bg-base-200 border border-base-300 rounded-box">
          <table className="table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Name</th>
                <th>Slug</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat._id}>
                  <td>{cat.order}</td>
                  <td className="font-semibold">{cat.name}</td>
                  <td className="text-xs">{cat.slug}</td>
                  <td>
                    <span
                      className={`badge badge-sm ${
                        cat.isActive ? "bg-accent text-white" : "bg-base-300"
                      }`}
                    >
                      {cat.isActive ? "Active" : "Hidden"}
                    </span>
                  </td>
                  <td className="text-right space-x-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(cat._id);
                        setName(cat.name);
                        setSlug(cat.slug);
                        setDescription(cat.description || "");
                        setOrder(cat.order);
                        setIsActive(cat.isActive);
                        setImage(cat.image || null);
                      }}
                      className="btn btn-xs btn-ghost"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat)}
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
