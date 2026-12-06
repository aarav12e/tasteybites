"use client";

import {
  formatINR,
  type CategoryDTO,
  type ImageAsset,
  type ProductDTO,
  type WeightOption,
} from "@tasteiy/shared";
import { Download, Edit, Plus, Trash2 } from "lucide-react";
import { useParams } from "next/navigation";
import { FormEvent, useState } from "react";
import useSWR from "swr";
import { AdminShell } from "@/components/admin/AdminShell";
import { CloudinaryUploader } from "@/components/admin/CloudinaryUploader";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";

const EMPTY_FORM = {
  name: "",
  slug: "",
  shortDescription: "",
  description: "",
  category: "",
  price: 200,
  compareAtPrice: 0,
  stock: 25,
  ingredients: "",
  shelfLife: "30 days in airtight container",
  spiceLevel: "mild" as ProductDTO["spiceLevel"],
  isVeg: true,
  isFeatured: false,
  isPublished: true,
  tags: "",
  seoTitle: "",
  seoDescription: "",
};

export default function AdminProductsPage() {
  const { adminPath } = useParams<{ adminPath: string }>();

  const { data: prodRes, isLoading, mutate } = useSWR("/admin/products?limit=50", (url) =>
    apiFetch<ProductDTO[]>(url, { isAdmin: true })
  );
  const { data: catRes } = useSWR("/admin/categories", (url) =>
    apiFetch<CategoryDTO[]>(url, { isAdmin: true })
  );

  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [images, setImages] = useState<ImageAsset[]>([]);
  const [weightOptions, setWeightOptions] = useState<WeightOption[]>([]);
  const [saving, setSaving] = useState(false);

  const products = prodRes?.data || [];
  const categories = catRes?.data || [];

  const startNew = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?._id || "" });
    setImages([]);
    setWeightOptions([{ label: "250g", price: 220, stock: 25, sku: `TST-${Date.now()}` }]);
    setShowForm(true);
  };

  const startEdit = (p: ProductDTO) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      slug: p.slug,
      shortDescription: p.shortDescription,
      description: p.description,
      category: typeof p.category === "object" ? p.category._id : p.category,
      price: p.price,
      compareAtPrice: p.compareAtPrice || 0,
      stock: p.stock,
      ingredients: p.ingredients || "",
      shelfLife: p.shelfLife || "",
      spiceLevel: p.spiceLevel,
      isVeg: p.isVeg,
      isFeatured: p.isFeatured,
      isPublished: p.isPublished,
      tags: (p.tags || []).join(", "),
      seoTitle: p.seo?.title || "",
      seoDescription: p.seo?.description || "",
    });
    setImages(p.images || []);
    setWeightOptions(p.weightOptions || []);
    setShowForm(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (images.length === 0) {
      notify.error("Please upload at least one image with alt text.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        slug: form.slug || undefined,
        shortDescription: form.shortDescription,
        description: form.description,
        category: form.category,
        price: Number(form.price),
        compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
        stock: Number(form.stock),
        ingredients: form.ingredients,
        shelfLife: form.shelfLife,
        spiceLevel: form.spiceLevel,
        isVeg: form.isVeg,
        isFeatured: form.isFeatured,
        isPublished: form.isPublished,
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        images,
        weightOptions,
        seo: {
          title: form.seoTitle || undefined,
          description: form.seoDescription || undefined,
        },
      };

      if (editingId) {
        await apiFetch(`/admin/products/${editingId}`, {
          method: "PUT",
          isAdmin: true,
          body: JSON.stringify(payload),
        });
        notify.success("Product updated!");
      } else {
        await apiFetch("/admin/products", {
          method: "POST",
          isAdmin: true,
          body: JSON.stringify(payload),
        });
        notify.success("Product created!");
      }
      setShowForm(false);
      await mutate();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (p: ProductDTO) => {
    try {
      await apiFetch(`/admin/products/${p._id}`, {
        method: "PUT",
        isAdmin: true,
        body: JSON.stringify({ isPublished: !p.isPublished }),
      });
      notify.success(p.isPublished ? "Product unpublished" : "Product published");
      await mutate();
    } catch {
      notify.error("Could not toggle publish status");
    }
  };

  const handleDelete = async (p: ProductDTO) => {
    if (!window.confirm(`Delete "${p.name}" and its Cloudinary images?`)) return;
    try {
      await apiFetch(`/admin/products/${p._id}`, { method: "DELETE", isAdmin: true });
      notify.success("Product deleted");
      await mutate();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const exportCsv = () => {
    const rows = [
      ["Name", "Slug", "Price", "Stock", "Published", "Featured"],
      ...products.map((p) => [
        `"${p.name.replace(/"/g, '""')}"`,
        p.slug,
        String(p.price),
        String(p.stock),
        String(p.isPublished),
        String(p.isFeatured),
      ]),
    ];
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tasteiy-products.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminShell adminPath={adminPath} title="Products & Pricing">
      <div className="flex flex-wrap justify-between gap-3">
        <button type="button" onClick={startNew} className="btn btn-primary btn-sm gap-2">
          <Plus className="w-4 h-4" /> Add New Snack
        </button>
        <button type="button" onClick={exportCsv} className="btn btn-outline btn-sm gap-2">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {showForm ? (
        <form
          onSubmit={handleSave}
          className="bg-base-200 border border-base-300 rounded-box p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-bold text-neutral">
              {editingId ? "Edit Product" : "New Product"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="btn btn-ghost btn-sm"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label-text text-xs font-medium">Product Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
            <div>
              <label className="label-text text-xs font-medium">Slug (auto if blank)</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
            <div>
              <label className="label-text text-xs font-medium">Category *</label>
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="select select-bordered w-full bg-base-100 mt-1"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="label-text text-xs font-medium">Base Price (₹) *</label>
              <input
                type="number"
                min={1}
                required
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
            <div>
              <label className="label-text text-xs font-medium">MRP / Compare Price (₹)</label>
              <input
                type="number"
                min={0}
                value={form.compareAtPrice}
                onChange={(e) => setForm({ ...form, compareAtPrice: Number(e.target.value) })}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
            <div>
              <label className="label-text text-xs font-medium">Total Stock *</label>
              <input
                type="number"
                min={0}
                required
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
            <div>
              <label className="label-text text-xs font-medium">Spice / Taste Profile</label>
              <select
                value={form.spiceLevel}
                onChange={(e) =>
                  setForm({ ...form, spiceLevel: e.target.value as ProductDTO["spiceLevel"] })
                }
                className="select select-bordered w-full bg-base-100 mt-1"
              >
                <option value="mild">Mild</option>
                <option value="medium">Medium</option>
                <option value="spicy">Spicy</option>
                <option value="sweet">Sweet</option>
                <option value="none">None</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label-text text-xs font-medium">Short Description *</label>
            <input
              type="text"
              required
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              className="input input-bordered w-full bg-base-100 mt-1"
            />
          </div>

          <div>
            <label className="label-text text-xs font-medium">Full Description *</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="textarea textarea-bordered w-full bg-base-100 mt-1"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label-text text-xs font-medium">Ingredients</label>
              <input
                type="text"
                value={form.ingredients}
                onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
            <div>
              <label className="label-text text-xs font-medium">Shelf Life</label>
              <input
                type="text"
                value={form.shelfLife}
                onChange={(e) => setForm({ ...form, shelfLife: e.target.value })}
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>
          </div>

          {/* Weight Options */}
          <div className="space-y-2 bg-base-100 border border-base-300 rounded-box p-4">
            <div className="flex justify-between items-center">
              <p className="text-xs font-semibold text-neutral">Pack Weight Variants</p>
              <button
                type="button"
                onClick={() =>
                  setWeightOptions([
                    ...weightOptions,
                    { label: "500g", price: 400, stock: 15, sku: `TST-${Date.now()}` },
                  ])
                }
                className="btn btn-xs btn-outline"
              >
                + Add Pack Option
              </button>
            </div>
            {weightOptions.map((opt, idx) => (
              <div key={idx} className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-center">
                <input
                  type="text"
                  placeholder="Label (250g)"
                  value={opt.label}
                  onChange={(e) => {
                    const next = [...weightOptions];
                    next[idx] = { ...opt, label: e.target.value };
                    setWeightOptions(next);
                  }}
                  className="input input-xs input-bordered"
                />
                <input
                  type="number"
                  placeholder="Price"
                  value={opt.price}
                  onChange={(e) => {
                    const next = [...weightOptions];
                    next[idx] = { ...opt, price: Number(e.target.value) };
                    setWeightOptions(next);
                  }}
                  className="input input-xs input-bordered"
                />
                <input
                  type="number"
                  placeholder="Stock"
                  value={opt.stock}
                  onChange={(e) => {
                    const next = [...weightOptions];
                    next[idx] = { ...opt, stock: Number(e.target.value) };
                    setWeightOptions(next);
                  }}
                  className="input input-xs input-bordered"
                />
                <input
                  type="text"
                  placeholder="SKU"
                  value={opt.sku}
                  onChange={(e) => {
                    const next = [...weightOptions];
                    next[idx] = { ...opt, sku: e.target.value };
                    setWeightOptions(next);
                  }}
                  className="input input-xs input-bordered"
                />
                <button
                  type="button"
                  onClick={() => setWeightOptions(weightOptions.filter((_, i) => i !== idx))}
                  className="btn btn-xs btn-ghost text-error"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {/* Cloudinary Images */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-neutral">Product Images (Cloudinary) *</p>
            <CloudinaryUploader
              folder="products"
              images={images}
              onUploaded={(asset) => setImages((prev) => [...prev, asset])}
              onRemove={(publicId) =>
                setImages((prev) => prev.filter((img) => img.publicId !== publicId))
              }
            />
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 cursor-pointer text-sm">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                className="checkbox checkbox-sm checkbox-primary"
              />
              Published
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-sm">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                className="checkbox checkbox-sm checkbox-primary"
              />
              Featured on Home
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-sm">
              <input
                type="checkbox"
                checked={form.isVeg}
                onChange={(e) => setForm({ ...form, isVeg: e.target.checked })}
                className="checkbox checkbox-sm checkbox-accent"
              />
              Pure Veg
            </label>
          </div>

          <button type="submit" disabled={saving} className="btn btn-primary">
            {saving ? "Saving..." : editingId ? "Update Product" : "Create Product"}
          </button>
        </form>
      ) : null}

      {isLoading ? (
        <TableSkeleton rows={6} cols={5} />
      ) : (
        <div className="overflow-x-auto bg-base-200 border border-base-300 rounded-box">
          <table className="table">
            <thead>
              <tr>
                <th>Snack</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>
                    <p className="font-semibold text-neutral">{p.name}</p>
                    <p className="text-xs text-neutral/70">{p.slug}</p>
                  </td>
                  <td className="text-sm">
                    {typeof p.category === "object" ? p.category?.name : "—"}
                  </td>
                  <td className="font-semibold">{formatINR(p.price)}</td>
                  <td>
                    <span className={p.stock <= 5 ? "text-error font-bold" : ""}>{p.stock}</span>
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => togglePublish(p)}
                      className={`badge cursor-pointer border-none ${
                        p.isPublished ? "bg-accent text-white" : "bg-base-300 text-neutral"
                      }`}
                    >
                      {p.isPublished ? "Published" : "Draft"}
                    </button>
                  </td>
                  <td className="text-right space-x-1">
                    <button
                      type="button"
                      onClick={() => startEdit(p)}
                      className="btn btn-xs btn-ghost"
                      aria-label={`Edit ${p.name}`}
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p)}
                      className="btn btn-xs btn-ghost text-error"
                      aria-label={`Delete ${p.name}`}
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
