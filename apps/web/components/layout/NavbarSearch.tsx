"use client";

import { formatINR, type ProductDTO } from "@tasteiy/shared";
import { ArrowRight, Loader2, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState } from "react";
import { apiFetch } from "@/lib/api";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary";

export function NavbarSearch({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ProductDTO[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }

    let cancelled = false;
    setSearching(true);
    const timer = window.setTimeout(async () => {
      try {
        const res = await apiFetch<ProductDTO[]>(
          `/products?search=${encodeURIComponent(trimmed)}&limit=5`
        );
        if (!cancelled) setResults(res.data);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 240);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  if (!isOpen) return null;

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    onClose();
    router.push(`/shop?search=${encodeURIComponent(trimmed)}`);
  };

  return (
    <div className="border-t border-base-300 bg-[#FFF8EC] px-4 py-3 shadow-lg">
      <div className="max-w-2xl mx-auto space-y-2.5">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Thekua, Pedakiya, Tilkut, Lai, Malpua, Nimki, Sev..."
              className="input input-sm input-bordered w-full pl-9 bg-white rounded-full h-10 border-base-300"
            />
          </div>
          <button
            type="submit"
            className="btn btn-sm bg-[#B51E06] hover:bg-[#9b1804] text-white border-none rounded-full px-5 h-10"
          >
            Search
          </button>
        </form>

        {query.trim().length >= 2 ? (
          <div className="bg-white border border-base-300 rounded-2xl overflow-hidden shadow-md">
            {searching ? (
              <div className="p-3.5 text-xs text-neutral/70 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-secondary" />
                Searching snacks...
              </div>
            ) : results.length > 0 ? (
              <div className="divide-y divide-base-300/60">
                {results.map((product) => {
                  const price = product.weightOptions?.[0]?.price || product.price;
                  const img = product.images?.[0];
                  return (
                    <Link
                      key={product._id}
                      href={`/shop/${product.slug}`}
                      onClick={onClose}
                      className="flex items-center gap-3 p-3 hover:bg-base-200 transition-colors"
                    >
                      <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-base-300 shrink-0">
                        {img ? (
                          <Image
                            src={optimizeCloudinaryUrl(img.url, 120)}
                            alt={product.name}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-heading font-bold text-sm text-neutral line-clamp-1">
                          {product.name}
                        </p>
                        <p className="text-xs text-secondary font-semibold">{formatINR(price)}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-neutral/40 shrink-0" />
                    </Link>
                  );
                })}
                <button
                  type="button"
                  onClick={handleSearch}
                  className="w-full p-2.5 text-xs font-semibold text-secondary bg-base-200/70 hover:bg-base-200 text-center"
                >
                  View all results for &ldquo;{query.trim()}&rdquo; →
                </button>
              </div>
            ) : (
              <p className="p-3.5 text-xs text-neutral/70 text-center">
                No snacks matched &ldquo;{query.trim()}&rdquo;.
              </p>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}
