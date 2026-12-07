"use client";

import {
  formatINR,
  slugify,
  type CategoryDTO,
  type ImageAsset,
  type ProductDTO,
  type WeightOption,
} from "@tasteiy/shared";
import {
  ArrowLeft,
  Check,
  Download,
  Edit,
  ExternalLink,
  Plus,
  Search,
  Star,
  Trash2,
  Zap,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import useSWR from "swr";
import { AdminShell } from "@/components/admin/AdminShell";
import { CloudinaryUploader } from "@/components/admin/CloudinaryUploader";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { apiFetch } from "@/lib/api";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary";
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
  const [slugManual, setSlugManual] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [images, setImages] = useState<ImageAsset[]>([]);
  const [weightOptions, setWeightOptions] = useState<WeightOption[]>([]);
  const [saving, setSaving] = useState(false);

  // Filters & Quick Inline Edit
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft" | "low_stock">("all");
  const [quickEditMode, setQuickEditMode] = useState(false);
  const [inlineEdits, setInlineEdits] = useState<Record<string, { price: number; stock: number }>>({});
  const [savingInline, setSavingInline] = useState(false);

  const products = useMemo(() => prodRes?.data || [], [prodRes]);
  const categories = useMemo(() => catRes?.data || [], [catRes]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter === "published" && !p.isPublished) return false;
      if (statusFilter === "draft" && p.isPublished) return false;
      if (statusFilter === "low_stock" && p.stock > 5) return false;
      const catId = p.category && typeof p.category === "object" ? p.category._id : p.category || "";
      if (categoryFilter && catId !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [products, search, categoryFilter, statusFilter]);

  const publishedCount = useMemo(() => products.filter((p) => p.isPublished).length, [products]);
  const lowStockCount = useMemo(() => products.filter((p) => p.stock <= 5).length, [products]);

  const dirtyProducts = useMemo(
    () =>
      products.filter((p) => {
        const draft = inlineEdits[p._id];
        if (!draft) return false;
        return draft.price !== p.price || draft.stock !== p.stock;
      }),
    [products, inlineEdits]
  );

  const toggleQuickEdit = () => {
    setQuickEditMode((prev) => {
      if (!prev) {
        const seed: Record<string, { price: number; stock: number }> = {};
        for (const p of products) {
          seed[p._id] = { price: p.price, stock: p.stock };
        }
        setInlineEdits(seed);
      } else {
        setInlineEdits({});
      }
      return !prev;
    });
  };

  const updateInlineField = (id: string, field: "price" | "stock", val: number) => {
    setInlineEdits((prev) => ({
      ...prev,
      [id]: {
        price: prev[id]?.price ?? 0,
        stock: prev[id]?.stock ?? 0,
        [field]: Number.isFinite(val) ? val : 0,
      },
    }));
  };

  const saveInlineRow = async (p: ProductDTO) => {
    const draft = inlineEdits[p._id];
    if (!draft) return;
    if (draft.price < 1 || draft.stock < 0) {
      notify.error("Price must be at least ₹1 and stock cannot be negative.");
      return;
    }
    setSavingInline(true);
    try {
      await apiFetch(`/admin/products/${p._id}`, {
        method: "PUT",
        isAdmin: true,
        body: JSON.stringify({
          price: Number(draft.price),
          stock: Math.round(Number(draft.stock)),
        }),
      });
      notify.success(`Updated ${p.name}`);
      await mutate();
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Inline update failed");
    } finally {
      setSavingInline(false);
    }
  };

  const saveAllInline = async () => {
    if (dirtyProducts.length === 0) return;
    const invalid = dirtyProducts.find((p) => {
      const d = inlineEdits[p._id];
      return !d || d.price < 1 || d.stock < 0;
    });
    if (invalid) {
      notify.error(`Check "${invalid.name}": price must be >= ₹1 and stock >= 0.`);
      return;
    }
    setSavingInline(true);
    try {
      const results = await Promise.allSettled(
        dirtyProducts.map((p) =>
          apiFetch(`/admin/products/${p._id}`, {
            method: "PUT",
            isAdmin: true,
            body: JSON.stringify({
              price: Number(inlineEdits[p._id].price),
              stock: Math.round(Number(inlineEdits[p._id].stock)),
            }),
          })
        )
      );
      const okCount = results.filter((r) => r.status === "fulfilled").length;
      const failCount = results.length - okCount;
      if (okCount > 0) {
        notify.success(
          failCount > 0
            ? `Updated ${okCount} snack(s), ${failCount} failed.`
            : `Updated ${okCount} snack(s)!`
        );
      } else {
        notify.error("Could not update snacks.");
      }
      await mutate();
    } finally {
      setSavingInline(false);
    }
  };

  const computedSlug = useMemo(
    () => (form.slug.trim() ? slugify(form.slug) : slugify(form.name)),
    [form.slug, form.name]
  );

  const startNew = () => {
    setEditingId(null);
    setSlugManual(false);
    setForm({ ...EMPTY_FORM, category: categories[0]?._id || "" });
    setImages([]);
    setWeightOptions([{ label: "250g", price: 220, stock: 25, sku: `TST-${Date.now()}` }]);
    setShowForm(true);
  };

  const startEdit = (p: ProductDTO) => {
    setEditingId(p._id);
    setSlugManual(true);
    setForm({
      name: p.name,
      slug: p.slug,
      shortDescription: p.shortDescription,
      description: p.description,
      category: p.category && typeof p.category === "object" ? p.category._id : p.category || "",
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
    if (!form.category) {
      notify.error("Please create or select a category first.");
      return;
    }
    if (images.length === 0) {
      notify.error("Please upload at least one product image.");
      return;
    }
    setSaving(true);
    try {
      const cleanSlug = computedSlug.length >= 2 ? computedSlug : undefined;
      const payload = {
        name: form.name.trim(),
        slug: cleanSlug,
        shortDescription: form.shortDescription.trim(),
        description: form.description.trim(),
        category: form.category,
        price: Number(form.price),
        compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : null,
        stock: Number(form.stock),
        ingredients: form.ingredients.trim(),
        shelfLife: form.shelfLife.trim(),
        spiceLevel: form.spiceLevel,
        isVeg: form.isVeg,
        isFeatured: form.isFeatured,
        isPublished: form.isPublished,
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        images,
        weightOptions: weightOptions.filter((opt) => opt.label.trim() && opt.sku.trim()),
        seo: {
          title: form.seoTitle.trim() || undefined,
          description: form.seoDescription.trim() || undefined,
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
      notify.success(p.isPublished ? "Product moved to draft" : "Product published live");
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
      {showForm ? (
        <form onSubmit={handleSave} className="space-y-6 pb-16">
          {/* Sticky Top Form Header */}
          <div className="sticky top-14 lg:top-0 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-base-200/95 backdrop-blur border border-base-300 px-4 py-3 shadow-sm">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn btn-sm btn-ghost gap-1.5 rounded-xl"
              >
                <ArrowLeft className="w-4 h-4" /> All Snacks
              </button>
              <h2 className="font-heading text-lg font-bold text-neutral">
                {editingId ? "Edit Snack" : "New Snack"}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn btn-sm btn-ghost rounded-xl"
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn btn-sm btn-primary rounded-xl px-5">
                {saving ? "Saving..." : editingId ? "Update Snack" : "Save Snack"}
              </button>
            </div>
          </div>

          <div className="bg-base-200/85 border border-base-300 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="label-text text-xs font-medium block">Product Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      name: nextName,
                      slug: slugManual ? prev.slug : slugify(nextName),
                    }));
                  }}
                  placeholder="e.g. Desi Ghee Chhath Thekua"
                  className="input input-bordered w-full bg-base-100 mt-1"
                />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <label className="label-text text-xs font-medium">URL Slug</label>
                  <button
                    type="button"
                    onClick={() => {
                      setSlugManual(false);
                      setForm((prev) => ({ ...prev, slug: slugify(prev.name) }));
                    }}
                    className="text-[11px] text-secondary hover:underline"
                  >
                    Auto-sync
                  </button>
                </div>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugManual(true);
                    setForm({ ...form, slug: e.target.value });
                  }}
                  onBlur={() => setForm((prev) => ({ ...prev, slug: computedSlug }))}
                  placeholder={computedSlug || "auto-from-name"}
                  className="input input-bordered w-full bg-base-100 mt-1 font-mono text-xs"
                />
              </div>
              <div>
                <label className="label-text text-xs font-medium block">Category *</label>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="label-text text-xs font-medium block">Base Price (₹) *</label>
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
                <label className="label-text text-xs font-medium block">MRP / Compare Price (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={form.compareAtPrice}
                  onChange={(e) => setForm({ ...form, compareAtPrice: Number(e.target.value) })}
                  className="input input-bordered w-full bg-base-100 mt-1"
                />
              </div>
              <div>
                <label className="label-text text-xs font-medium block">Total Stock *</label>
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
                <label className="label-text text-xs font-medium block">Spice / Taste Profile</label>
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
              <label className="label-text text-xs font-medium block">Short Description *</label>
              <input
                type="text"
                required
                value={form.shortDescription}
                onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                placeholder="1-line appetizing hook for product cards"
                className="input input-bordered w-full bg-base-100 mt-1"
              />
            </div>

            <div>
              <label className="label-text text-xs font-medium block">Full Description *</label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="textarea textarea-bordered w-full bg-base-100 mt-1"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="label-text text-xs font-medium block">Ingredients</label>
                <input
                  type="text"
                  value={form.ingredients}
                  onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
                  className="input input-bordered w-full bg-base-100 mt-1"
                />
              </div>
              <div>
                <label className="label-text text-xs font-medium block">Shelf Life</label>
                <input
                  type="text"
                  value={form.shelfLife}
                  onChange={(e) => setForm({ ...form, shelfLife: e.target.value })}
                  className="input input-bordered w-full bg-base-100 mt-1"
                />
              </div>
              <div>
                <label className="label-text text-xs font-medium block">Tags (comma separated)</label>
                <input
                  type="text"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="bestseller, chhath, desi-ghee"
                  className="input input-bordered w-full bg-base-100 mt-1"
                />
              </div>
            </div>

            {/* Weight Options */}
            <div className="space-y-3 bg-base-100 border border-base-300 rounded-2xl p-4">
              <div className="flex justify-between items-center gap-2">
                <p className="text-xs font-semibold text-neutral">Pack Weight Variants</p>
                <button
                  type="button"
                  onClick={() =>
                    setWeightOptions([
                      ...weightOptions,
                      { label: "500g", price: 400, stock: 15, sku: `TST-${Date.now()}` },
                    ])
                  }
                  className="btn btn-xs btn-outline rounded-lg"
                >
                  + Add Pack Option
                </button>
              </div>
              {weightOptions.length > 0 ? (
                <div className="hidden sm:grid grid-cols-5 gap-2 text-[11px] font-medium text-neutral/65 px-0.5">
                  <span>Weight Label</span>
                  <span>Price (₹)</span>
                  <span>Stock</span>
                  <span>SKU Code</span>
                  <span className="text-right">Remove</span>
                </div>
              ) : null}
              {weightOptions.map((opt, idx) => (
                <div key={idx} className="grid grid-cols-2 sm:grid-cols-5 gap-2 items-center">
                  <input
                    type="text"
                    placeholder="250g"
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
                    className="input input-xs input-bordered font-mono"
                  />
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => setWeightOptions(weightOptions.filter((_, i) => i !== idx))}
                      className="btn btn-xs btn-ghost text-error"
                    >
                      Remove
                    </button>
                  </div>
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

            {/* SEO Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-base-100 border border-base-300 rounded-2xl p-4">
              <div>
                <label className="label-text text-xs font-medium block">Custom SEO Title</label>
                <input
                  type="text"
                  maxLength={120}
                  value={form.seoTitle}
                  onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                  placeholder={form.name || "Optional custom search title"}
                  className="input input-sm input-bordered w-full mt-1"
                />
              </div>
              <div>
                <label className="label-text text-xs font-medium block">
                  Custom SEO Meta Description
                </label>
                <input
                  type="text"
                  maxLength={320}
                  value={form.seoDescription}
                  onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
                  placeholder={form.shortDescription || "Optional search result description"}
                  className="input input-sm input-bordered w-full mt-1"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-1">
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
          </div>
        </form>
      ) : (
        <div className="space-y-5">
          {/* Header Stats + Actions */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-3 py-1 rounded-full bg-base-200 border border-base-300 font-medium">
                {products.length} Total Snacks
              </span>
              <span className="px-3 py-1 rounded-full bg-accent/15 text-accent font-medium">
                {publishedCount} Live
              </span>
              {lowStockCount > 0 ? (
                <button
                  type="button"
                  onClick={() => setStatusFilter(statusFilter === "low_stock" ? "all" : "low_stock")}
                  className="px-3 py-1 rounded-full bg-warning/25 text-secondary font-semibold hover:bg-warning/40"
                >
                  {lowStockCount} Low Stock
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={toggleQuickEdit}
                className={`btn btn-sm rounded-xl gap-1.5 ${
                  quickEditMode ? "btn-secondary" : "btn-outline bg-base-100"
                }`}
              >
                <Zap className="w-4 h-4" />
                {quickEditMode ? "Exit Quick Edit" : "Quick Stock & Price"}
              </button>
              <button type="button" onClick={exportCsv} className="btn btn-outline btn-sm rounded-xl gap-2">
                <Download className="w-4 h-4" /> Export CSV
              </button>
              <button type="button" onClick={startNew} className="btn btn-primary btn-sm rounded-xl gap-2">
                <Plus className="w-4 h-4" /> Add New Snack
              </button>
            </div>
          </div>

          {quickEditMode ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-primary/15 border border-primary/50 px-4 py-2.5 text-xs">
              <span className="font-medium text-neutral">
                Quick Edit Mode active — edit Price (₹) or Stock directly in any row.{" "}
                {dirtyProducts.length > 0 ? (
                  <strong className="text-secondary">
                    {dirtyProducts.length} unsaved change(s)
                  </strong>
                ) : null}
              </span>
              {dirtyProducts.length > 0 ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const reset: Record<string, { price: number; stock: number }> = {};
                      for (const p of products) {
                        reset[p._id] = { price: p.price, stock: p.stock };
                      }
                      setInlineEdits(reset);
                    }}
                    className="btn btn-xs btn-ghost"
                  >
                    Discard
                  </button>
                  <button
                    type="button"
                    disabled={savingInline}
                    onClick={saveAllInline}
                    className="btn btn-xs btn-primary rounded-lg gap-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    {savingInline ? "Saving..." : `Save All (${dirtyProducts.length})`}
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Search & Filters */}
          <div className="flex flex-wrap items-center gap-3 bg-base-200 border border-base-300 rounded-2xl p-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-neutral/50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search snacks by name, slug, or tag..."
                className="input input-sm input-bordered w-full pl-9 bg-base-100"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="select select-sm select-bordered bg-base-100"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>

            <div className="join">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "published", label: "Live" },
                  { id: "draft", label: "Draft" },
                  { id: "low_stock", label: "Low Stock" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`btn btn-xs join-item ${
                    statusFilter === tab.id ? "btn-primary" : "btn-ghost bg-base-100"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <TableSkeleton rows={6} cols={5} />
          ) : filteredProducts.length === 0 ? (
            <div className="bg-base-200 border border-base-300 rounded-2xl p-10 text-center space-y-3">
              <p className="font-heading text-xl text-neutral">No matching snacks found</p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategoryFilter("");
                  setStatusFilter("all");
                }}
                className="btn btn-outline btn-sm rounded-xl"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto bg-base-200 border border-base-300 rounded-2xl">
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
                  {filteredProducts.map((p) => {
                    const draft = inlineEdits[p._id];
                    const isDirty =
                      quickEditMode &&
                      Boolean(draft) &&
                      (draft.price !== p.price || draft.stock !== p.stock);
                    const currentStock = quickEditMode && draft ? draft.stock : p.stock;

                    return (
                      <tr
                        key={p._id}
                        className={isDirty ? "bg-primary/10" : "hover:bg-base-100/60"}
                      >
                        <td>
                          <div className="flex items-center gap-3 min-w-[220px]">
                            <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-base-300 border border-base-300 shrink-0">
                              {p.images?.[0]?.url ? (
                                <Image
                                  src={optimizeCloudinaryUrl(p.images[0].url, 200)}
                                  alt={p.images[0].alt || p.name}
                                  fill
                                  sizes="64px"
                                  className="object-cover"
                                />
                              ) : null}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-neutral truncate max-w-xs flex items-center gap-1.5">
                                <span>{p.name}</span>
                                {p.isFeatured ? (
                                  <Star className="w-3.5 h-3.5 fill-primary text-primary shrink-0" />
                                ) : null}
                              </p>
                              <p className="text-xs text-neutral/65 font-mono truncate max-w-xs">
                                /shop/{p.slug}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="text-xs">
                          {p.category && typeof p.category === "object" ? p.category.name : "—"}
                        </td>
                        <td className="font-semibold whitespace-nowrap">
                          {quickEditMode && draft ? (
                            <div className="inline-flex items-center gap-1">
                              <span className="text-xs text-neutral/65">₹</span>
                              <input
                                type="number"
                                min={1}
                                value={draft.price}
                                onChange={(e) =>
                                  updateInlineField(p._id, "price", Number(e.target.value))
                                }
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    saveInlineRow(p);
                                  }
                                }}
                                aria-label={`Price for ${p.name}`}
                                className="input input-xs input-bordered w-20 bg-base-100 font-semibold"
                              />
                            </div>
                          ) : (
                            formatINR(p.price)
                          )}
                        </td>
                        <td>
                          {quickEditMode && draft ? (
                            <input
                              type="number"
                              min={0}
                              value={draft.stock}
                              onChange={(e) =>
                                updateInlineField(p._id, "stock", Number(e.target.value))
                              }
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  saveInlineRow(p);
                                }
                              }}
                              aria-label={`Stock for ${p.name}`}
                              className={`input input-xs input-bordered w-20 bg-base-100 font-semibold ${
                                currentStock <= 5 ? "border-error text-error" : ""
                              }`}
                            />
                          ) : (
                            <span
                              className={`font-semibold ${
                                p.stock <= 5 ? "text-error" : "text-neutral"
                              }`}
                            >
                              {p.stock}
                            </span>
                          )}
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => togglePublish(p)}
                            title="Click to toggle publish status"
                            className={`badge badge-sm cursor-pointer border-none ${
                              p.isPublished ? "bg-accent text-white" : "bg-base-300 text-neutral"
                            }`}
                          >
                            {p.isPublished ? "Published" : "Draft"}
                          </button>
                        </td>
                        <td className="text-right whitespace-nowrap space-x-1">
                          {isDirty ? (
                            <button
                              type="button"
                              disabled={savingInline}
                              onClick={() => saveInlineRow(p)}
                              className="btn btn-xs btn-primary rounded-lg gap-1"
                            >
                              <Check className="w-3.5 h-3.5" /> Save
                            </button>
                          ) : null}
                          {p.isPublished ? (
                            <Link
                              href={`/shop/${p.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-xs btn-ghost"
                              aria-label={`View ${p.name} live`}
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                          ) : null}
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
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
