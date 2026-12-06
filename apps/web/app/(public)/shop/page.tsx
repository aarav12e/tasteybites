import type { CategoryDTO, ProductDTO } from "@tasteiy/shared";
import type { Metadata } from "next";
import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";
import { safeServerFetch } from "@/lib/api";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Shop Thekua, Pedakiya, Tilkut, Lai, Malpua, Nimki & Sev",
  description:
    "Browse handmade Desi Ghee Thekua, Khoya Pedakiya, Gaya Tilkut, Murmura Lai, Kesar Malpua, Banana Pua, Ajwain Nimki, and Besan Sev.",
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

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <header className="space-y-2 border-b border-base-300 pb-6">
        <p className="font-accent text-2xl text-secondary">Fresh from Our Heritage Kitchen</p>
        <h1 className="text-4xl font-heading font-bold text-neutral">
          Thekua, Pedakiya, Tilkut, Lai &amp; More
        </h1>
        <p className="text-neutral/80 max-w-2xl text-sm">
          Handcrafted in small batches with pure desi ghee, organic jaggery, roasted sesame, and
          cold-pressed groundnut oil.
        </p>
      </header>

      <ShopCatalogClient
        initialProducts={productsRes.data}
        initialMeta={productsRes.meta}
        categories={categoriesRes.data}
        initialFilters={{
          category: searchParams.category || "",
          search: searchParams.search || "",
          sort: searchParams.sort || "newest",
          inStock: searchParams.inStock === "true",
          page: Math.max(1, Number(searchParams.page) || 1),
        }}
      />
    </div>
  );
}
