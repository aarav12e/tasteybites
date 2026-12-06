"use client";

import type { ApiMeta, CategoryDTO, ProductDTO } from "@tasteiy/shared";
import { Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductCardSkeleton } from "@/components/skeletons/ProductCardSkeleton";
import { apiFetch } from "@/lib/api";

const QuickViewModal = dynamic(
  () => import("@/components/product/QuickViewModal").then((m) => m.QuickViewModal),
  { ssr: false }
);

interface InitialFilters {
  category: string;
  search: string;
  sort: string;
  inStock: boolean;
  page: number;
}

export function ShopCatalogClient({
  initialProducts,
  initialMeta,
  categories,
  initialFilters,
}: {
  initialProducts: ProductDTO[];
  initialMeta?: ApiMeta;
  categories: CategoryDTO[];
  initialFilters: InitialFilters;
}) {
  const router = useRouter();

  const [category, setCategory] = useState(initialFilters.category);
  const [searchInput, setSearchInput] = useState(initialFilters.search);
  const [debouncedSearch, setDebouncedSearch] = useState(initialFilters.search);
  const [sort, setSort] = useState(initialFilters.sort || "newest");
  const [inStock, setInStock] = useState(initialFilters.inStock);
  const [page, setPage] = useState(initialFilters.page || 1);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductDTO | null>(null);

  // Sync if URL query params change from external navigation (e.g. Navbar search)
  useEffect(() => {
    setCategory(initialFilters.category);
    setSearchInput(initialFilters.search);
    setDebouncedSearch(initialFilters.search);
    setSort(initialFilters.sort || "newest");
    setInStock(initialFilters.inStock);
    setPage(initialFilters.page || 1);
  }, [
    initialFilters.category,
    initialFilters.search,
    initialFilters.sort,
    initialFilters.inStock,
    initialFilters.page,
  ]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      if (debouncedSearch !== searchInput.trim()) {
        setDebouncedSearch(searchInput.trim());
        setPage(1);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [searchInput, debouncedSearch]);

  const queryString = useMemo(() => {
    const p = new URLSearchParams();
    if (category) p.set("category", category);
    if (debouncedSearch) p.set("search", debouncedSearch);
    if (sort && sort !== "newest") p.set("sort", sort);
    if (inStock) p.set("inStock", "true");
    if (page > 1) p.set("page", String(page));
    return p.toString();
  }, [category, debouncedSearch, sort, inStock, page]);

  // Keep browser URL synchronized without full reload
  useEffect(() => {
    const nextUrl = queryString ? `/shop?${queryString}` : "/shop";
    router.replace(nextUrl, { scroll: false });
  }, [queryString, router]);

  const apiQuery = useMemo(() => {
    const p = new URLSearchParams();
    if (category) p.set("category", category);
    if (debouncedSearch) p.set("search", debouncedSearch);
    p.set("sort", sort || "newest");
    if (inStock) p.set("inStock", "true");
    p.set("page", String(page));
    p.set("limit", "12");
    return `/products?${p.toString()}`;
  }, [category, debouncedSearch, sort, inStock, page]);

  const isInitialQuery =
    category === initialFilters.category &&
    debouncedSearch === initialFilters.search &&
    sort === (initialFilters.sort || "newest") &&
    inStock === initialFilters.inStock &&
    page === (initialFilters.page || 1);

  const { data, isLoading, isValidating } = useSWR(
    apiQuery,
    (url: string) => apiFetch<ProductDTO[]>(url),
    {
      fallbackData: isInitialQuery
        ? { data: initialProducts, meta: initialMeta }
        : undefined,
      keepPreviousData: true,
    }
  );

  const products = data?.data || [];
  const meta = data?.meta;

  const hasActiveFilters = Boolean(category || debouncedSearch || inStock || sort !== "newest");

  const resetFilters = () => {
    setCategory("");
    setSearchInput("");
    setDebouncedSearch("");
    setSort("newest");
    setInStock(false);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Category Pills */}
      {categories.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCategory("");
              setPage(1);
            }}
            className={`btn btn-sm rounded-full shrink-0 transition-all ${
              category === ""
                ? "btn-neutral text-neutral-content shadow-sm"
                : "bg-base-200 border-base-300 text-neutral hover:bg-base-300/70"
            }`}
          >
            All Snacks
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => {
                setCategory(cat.slug);
                setPage(1);
              }}
              className={`btn btn-sm rounded-full shrink-0 transition-all ${
                category === cat.slug
                  ? "btn-primary text-primary-content shadow-sm"
                  : "bg-base-200 border-base-300 text-neutral hover:bg-base-300/70"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      ) : null}

      {/* Controls Bar */}
      <div className="bg-base-200/80 border border-base-300 rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral/55 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search thekua, pedakiya, tilkut, lai, malpua, nimki, sev..."
            aria-label="Search snacks"
            className="input input-sm input-bordered w-full pl-9 pr-8 bg-base-100 rounded-xl h-10"
          />
          {searchInput ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setSearchInput("");
                setDebouncedSearch("");
                setPage(1);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral/50 hover:text-neutral"
            >
              <X className="w-4 h-4" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2 flex-1 sm:flex-none min-w-0">
            <SlidersHorizontal className="w-4 h-4 text-secondary hidden sm:block shrink-0" />
            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="select select-sm select-bordered bg-base-100 rounded-xl h-10 w-full sm:w-auto"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="popular">Most Popular</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>

          <label className="inline-flex items-center gap-2 cursor-pointer bg-base-100 border border-base-300 rounded-xl px-3 h-10">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => {
                setInStock(e.target.checked);
                setPage(1);
              }}
              className="checkbox checkbox-xs checkbox-primary"
            />
            <span className="text-xs sm:text-sm font-medium text-neutral">In stock only</span>
          </label>
        </div>
      </div>

      {/* Active filter summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral/75">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-neutral">
            {meta ? `Showing ${products.length} of ${meta.total} snacks` : `${products.length} snacks`}
          </span>
          {isValidating ? (
            <span className="inline-flex items-center gap-1 text-secondary">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Updating...
            </span>
          ) : null}
          {debouncedSearch ? (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                setDebouncedSearch("");
                setPage(1);
              }}
              className="badge badge-sm bg-base-200 border-base-300 gap-1 hover:bg-base-300"
            >
              &ldquo;{debouncedSearch}&rdquo; <X className="w-3 h-3" />
            </button>
          ) : null}
          {inStock ? (
            <button
              type="button"
              onClick={() => {
                setInStock(false);
                setPage(1);
              }}
              className="badge badge-sm bg-base-200 border-base-300 gap-1 hover:bg-base-300"
            >
              In stock <X className="w-3 h-3" />
            </button>
          ) : null}
        </div>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={resetFilters}
            className="text-secondary font-semibold hover:underline"
          >
            Reset all filters
          </button>
        ) : null}
      </div>

      {/* Product Grid */}
      {isLoading && products.length === 0 ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {Array.from({ length: 8 }).map((_, idx) => (
            <ProductCardSkeleton key={idx} />
          ))}
        </div>
      ) : products.length > 0 ? (
        <>
          <div
            className={`grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 transition-opacity duration-200 ${
              isValidating ? "opacity-75" : "opacity-100"
            }`}
          >
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>

          {meta && meta.totalPages > 1 ? (
            <div className="flex justify-center items-center gap-2 pt-6">
              <button
                type="button"
                disabled={meta.page <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="btn btn-sm btn-outline border-neutral text-neutral rounded-full"
              >
                Previous
              </button>
              <span className="text-sm font-medium text-neutral px-3">
                Page {meta.page} of {meta.totalPages}
              </span>
              <button
                type="button"
                disabled={meta.page >= meta.totalPages}
                onClick={() => {
                  setPage((p) => p + 1);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="btn btn-sm btn-outline border-neutral text-neutral rounded-full"
              >
                Next
              </button>
            </div>
          ) : null}
        </>
      ) : (
        <div className="bg-base-200 border border-base-300 rounded-box p-12 text-center space-y-3">
          <p className="font-heading text-2xl text-neutral">No snacks matched your filters</p>
          <p className="text-sm text-neutral/75">
            Try clearing your search or exploring all categories.
          </p>
          <button type="button" onClick={resetFilters} className="btn btn-primary btn-sm rounded-full">
            Show All Snacks
          </button>
        </div>
      )}

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
}
