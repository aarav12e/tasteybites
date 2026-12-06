import type { CategoryDTO, ProductDTO } from "@tasteiy/shared";
import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { safeServerFetch } from "@/lib/api";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Shop Handmade Traditional Snacks",
  description:
    "Browse handmade Kai Murukku, Karupatti Sesame Chikki, Madras Mixture, A2 Ghee Mysore Pak, and festive gift hampers.",
  alternates: { canonical: "/shop" },
};

interface ShopSearchParams {
  category?: string;
  search?: string;
  sort?: string;
  inStock?: string;
  page?: string;
}

export default async function ShopPage({ searchParams }: { searchParams: ShopSearchParams }) {
  const params = new URLSearchParams();
  if (searchParams.category) params.set("category", searchParams.category);
  if (searchParams.search) params.set("search", searchParams.search);
  if (searchParams.sort) params.set("sort", searchParams.sort);
  if (searchParams.inStock) params.set("inStock", searchParams.inStock);
  params.set("page", searchParams.page || "1");
  params.set("limit", "12");

  const [productsRes, categoriesRes] = await Promise.all([
    safeServerFetch<ProductDTO[]>(`/products?${params.toString()}`, [], 300),
    safeServerFetch<CategoryDTO[]>("/categories", [], 300),
  ]);

  const products = productsRes.data;
  const meta = productsRes.meta;
  const categories = categoriesRes.data;

  const buildPageUrl = (nextPage: number) => {
    const p = new URLSearchParams(params.toString());
    p.set("page", String(nextPage));
    return `/shop?${p.toString()}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <header className="space-y-2 border-b border-base-300 pb-6">
        <p className="font-accent text-2xl text-secondary">Fresh from Our Kitchen</p>
        <h1 className="text-4xl font-heading font-bold text-neutral">Shop Traditional Snacks</h1>
        <p className="text-neutral/80 max-w-2xl text-sm">
          Crafted in small batches with cold-pressed oils, pure palm jaggery, and heirloom recipes.
        </p>
      </header>

      {/* Filters Bar */}
      <form
        method="GET"
        action="/shop"
        className="bg-base-200 border border-base-300 rounded-box p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
      >
        <div>
          <label htmlFor="shop-search" className="label-text text-xs font-medium block mb-1">
            Search
          </label>
          <input
            id="shop-search"
            type="search"
            name="search"
            defaultValue={searchParams.search || ""}
            placeholder="Murukku, chikki, ghee..."
            className="input input-sm input-bordered w-full bg-base-100"
          />
        </div>

        <div>
          <label htmlFor="shop-category" className="label-text text-xs font-medium block mb-1">
            Category
          </label>
          <select
            id="shop-category"
            name="category"
            defaultValue={searchParams.category || ""}
            className="select select-sm select-bordered w-full bg-base-100"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="shop-sort" className="label-text text-xs font-medium block mb-1">
            Sort By
          </label>
          <select
            id="shop-sort"
            name="sort"
            defaultValue={searchParams.sort || "newest"}
            className="select select-sm select-bordered w-full bg-base-100"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="popular">Most Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        <label className="flex items-center gap-2 cursor-pointer py-1.5">
          <input
            type="checkbox"
            name="inStock"
            value="true"
            defaultChecked={searchParams.inStock === "true"}
            className="checkbox checkbox-sm checkbox-primary"
          />
          <span className="text-sm text-neutral">In stock only</span>
        </label>

        <div className="flex gap-2">
          <button type="submit" className="btn btn-primary btn-sm flex-1">
            Apply
          </button>
          <Link href="/shop" className="btn btn-ghost btn-sm">
            Reset
          </Link>
        </div>
      </form>

      {/* Product Grid */}
      {products.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {meta && meta.totalPages > 1 ? (
            <div className="flex justify-center gap-2 pt-6">
              {meta.page > 1 ? (
                <Link href={buildPageUrl(meta.page - 1)} className="btn btn-sm btn-outline">
                  Previous
                </Link>
              ) : null}
              <span className="btn btn-sm btn-ghost no-animation">
                Page {meta.page} of {meta.totalPages}
              </span>
              {meta.page < meta.totalPages ? (
                <Link href={buildPageUrl(meta.page + 1)} className="btn btn-sm btn-outline">
                  Next
                </Link>
              ) : null}
            </div>
          ) : null}
        </>
      ) : (
        <div className="bg-base-200 border border-base-300 rounded-box p-12 text-center space-y-3">
          <p className="font-heading text-2xl text-neutral">No snacks matched your filters</p>
          <p className="text-sm text-neutral/75">
            Try clearing your search or exploring all categories.
          </p>
          <Link href="/shop" className="btn btn-primary btn-sm">
            Show All Snacks
          </Link>
        </div>
      )}
    </div>
  );
}
