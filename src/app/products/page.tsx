"use client";

import React, { Suspense, useEffect, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  Package,
} from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/shared/ProductCard";
import RatingStars from "@/components/shared/RatingStars";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface Category {
  id: string;
  name: string;
  slug: string;
  _count: { products: number };
}

interface ProductStore {
  id: string;
  name: string;
  slug: string;
  logo?: string;
}

interface ProductCategory {
  id: string;
  name: string;
  slug: string;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice?: number;
  images: string[];
  rating: number;
  totalRatings: number;
  isFeatured?: boolean;
  isNew?: boolean;
  store: ProductStore;
  category: ProductCategory;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function ProductsPageWrapper() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <ProductsPage />
    </Suspense>
  );
}

function ProductsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  /* --- state --- */
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  /* derive filter state from URL */
  const selectedCategories = searchParams.get("category")?.split(",").filter(Boolean) ?? [];
  const search = searchParams.get("search") ?? "";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const sort = searchParams.get("sort") ?? "";
  const ratingFilter = searchParams.get("rating") ?? "";
  const page = parseInt(searchParams.get("page") ?? "1");

  /* local input state for price (debounce-friendly) */
  const [localMin, setLocalMin] = useState(minPrice);
  const [localMax, setLocalMax] = useState(maxPrice);

  /* --- helpers to update URL --- */
  const buildParams = useCallback(
    (overrides: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(overrides).forEach(([key, val]) => {
        if (val) params.set(key, val);
        else params.delete(key);
      });
      return params;
    },
    [searchParams]
  );

  const pushParams = useCallback(
    (overrides: Record<string, string | undefined>) => {
      const params = buildParams(overrides);
      // always reset to page 1 unless we're changing page
      if (!("page" in overrides)) params.delete("page");
      router.push(`/products?${params.toString()}`);
    },
    [buildParams, router]
  );

  /* --- fetch categories --- */
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/categories");
        const json = await res.json();
        if (json.success) setCategories(json.categories || []);
      } catch (err) {
        console.error("Failed to load categories", err);
      } finally {
        setLoadingCategories(false);
      }
    })();
  }, []);

  /* --- fetch products whenever URL params change --- */
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (selectedCategories.length === 1) params.set("category", selectedCategories[0]);
        if (minPrice) params.set("minPrice", minPrice);
        if (maxPrice) params.set("maxPrice", maxPrice);
        if (sort) params.set("sort", sort);
        if (ratingFilter) params.set("rating", ratingFilter);
        params.set("page", String(page));
        params.set("limit", "20");

        const res = await fetch(`/api/products?${params.toString()}`);
        const json = await res.json();
        if (json.success) {
          setProducts(json.products || []);
          setPagination(json.pagination);
        }
      } catch (err) {
        console.error("Failed to load products", err);
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);

  /* --- category toggle --- */
  const toggleCategory = (slug: string) => {
    let next: string[];
    if (selectedCategories.includes(slug)) {
      next = selectedCategories.filter((c) => c !== slug);
    } else {
      next = [...selectedCategories, slug];
    }
    pushParams({ category: next.length ? next.join(",") : undefined });
  };

  /* --- price apply --- */
  const applyPrice = () => {
    pushParams({
      minPrice: localMin || undefined,
      maxPrice: localMax || undefined,
    });
  };

  /* --- rating filter --- */
  const setRating = (r: number) => {
    pushParams({ rating: ratingFilter === String(r) ? undefined : String(r) });
  };

  /* --- clear all --- */
  const clearFilters = () => {
    router.push("/products");
    setLocalMin("");
    setLocalMax("");
  };

  const hasActiveFilters =
    selectedCategories.length > 0 || minPrice || maxPrice || ratingFilter || search;

  /* --- sidebar content (shared for mobile & desktop) --- */
  const filterContent = (
    <div className="space-y-8">
      {/* Categories */}
      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-amber-900">
          Categories
        </h3>
        {loadingCategories ? (
          <LoadingSpinner size="sm" />
        ) : (
          <div className="space-y-2">
            {categories.map((cat) => (
              <label
                key={cat.id}
                className="flex cursor-pointer items-center gap-2 text-sm text-amber-800"
              >
                <Checkbox
                  checked={selectedCategories.includes(cat.slug)}
                  onCheckedChange={() => toggleCategory(cat.slug)}
                  className="border-amber-300 data-[state=checked]:bg-amber-700 data-[state=checked]:border-amber-700"
                />
                <span className="flex-1">{cat.name}</span>
                <span className="text-xs text-amber-500">
                  ({cat._count.products})
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Price Range */}
      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-amber-900">
          Price Range
        </h3>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            placeholder="Min"
            value={localMin}
            onChange={(e) => setLocalMin(e.target.value)}
            className="h-9 border-amber-200 text-sm"
          />
          <span className="text-amber-400">–</span>
          <Input
            type="number"
            placeholder="Max"
            value={localMax}
            onChange={(e) => setLocalMax(e.target.value)}
            className="h-9 border-amber-200 text-sm"
          />
        </div>
        <Button
          size="sm"
          onClick={applyPrice}
          className="mt-2 w-full bg-amber-700 text-white hover:bg-amber-800"
        >
          Apply
        </Button>
      </div>

      {/* Rating */}
      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-amber-900">
          Minimum Rating
        </h3>
        <div className="space-y-1.5">
          {[4, 3, 2, 1].map((r) => (
            <button
              key={r}
              onClick={() => setRating(r)}
              className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition-colors ${
                ratingFilter === String(r)
                  ? "bg-amber-100 text-amber-900"
                  : "text-amber-700 hover:bg-amber-50"
              }`}
            >
              <RatingStars rating={r} size="sm" />
              <span>&amp; Up</span>
            </button>
          ))}
        </div>
      </div>

      {/* Clear */}
      {hasActiveFilters && (
        <Button
          variant="outline"
          size="sm"
          onClick={clearFilters}
          className="w-full border-amber-300 text-amber-800 hover:bg-amber-50"
        >
          Clear All Filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-amber-50/30">
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
        {/* Page title + controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-amber-950">All Products</h1>
            {!loading && (
              <p className="mt-1 text-sm text-amber-600">
                {pagination.total} product{pagination.total !== 1 && "s"} found
              </p>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Mobile filter toggle */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
              className="border-amber-300 text-amber-800 hover:bg-amber-50 lg:hidden"
            >
              <SlidersHorizontal className="mr-1.5 size-4" /> Filters
            </Button>

            {/* Sort */}
            <Select value={sort} onValueChange={(v) => pushParams({ sort: v || undefined })}>
              <SelectTrigger className="h-9 w-44 border-amber-200 bg-white text-sm text-amber-800">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="price_asc">Price: Low to High</SelectItem>
                <SelectItem value="price_desc">Price: High to Low</SelectItem>
                <SelectItem value="popular">Most Popular</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Active filter badges */}
        {hasActiveFilters && (
          <div className="mt-4 flex flex-wrap gap-2">
            {search && (
              <Badge
                variant="secondary"
                className="gap-1 bg-amber-100 text-amber-800"
              >
                Search: {search}
                <button onClick={() => pushParams({ search: undefined })}>
                  <X className="size-3" />
                </button>
              </Badge>
            )}
            {selectedCategories.map((slug) => {
              const cat = categories.find((c) => c.slug === slug);
              return (
                <Badge
                  key={slug}
                  variant="secondary"
                  className="gap-1 bg-amber-100 text-amber-800"
                >
                  {cat?.name ?? slug}
                  <button onClick={() => toggleCategory(slug)}>
                    <X className="size-3" />
                  </button>
                </Badge>
              );
            })}
            {(minPrice || maxPrice) && (
              <Badge
                variant="secondary"
                className="gap-1 bg-amber-100 text-amber-800"
              >
                ₹{minPrice || "0"} – ₹{maxPrice || "∞"}
                <button
                  onClick={() => {
                    setLocalMin("");
                    setLocalMax("");
                    pushParams({ minPrice: undefined, maxPrice: undefined });
                  }}
                >
                  <X className="size-3" />
                </button>
              </Badge>
            )}
            {ratingFilter && (
              <Badge
                variant="secondary"
                className="gap-1 bg-amber-100 text-amber-800"
              >
                {ratingFilter}★ &amp; Up
                <button onClick={() => pushParams({ rating: undefined })}>
                  <X className="size-3" />
                </button>
              </Badge>
            )}
          </div>
        )}

        <div className="mt-6 flex gap-8">
          {/* Desktop sidebar */}
          <aside className="hidden w-60 shrink-0 lg:block">
            <div className="sticky top-24 rounded-xl border border-amber-100 bg-white p-5 shadow-sm">
              {filterContent}
            </div>
          </aside>

          {/* Mobile sidebar drawer */}
          {mobileFiltersOpen && (
            <div className="fixed inset-0 z-50 flex lg:hidden">
              <div
                className="absolute inset-0 bg-black/40"
                onClick={() => setMobileFiltersOpen(false)}
              />
              <div className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto bg-white p-6 shadow-xl">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-amber-950">Filters</h2>
                  <button onClick={() => setMobileFiltersOpen(false)}>
                    <X className="size-5 text-amber-600" />
                  </button>
                </div>
                {filterContent}
              </div>
            </div>
          )}

          {/* Product Grid */}
          <div className="flex-1">
            {loading ? (
              <LoadingSpinner className="py-20" />
            ) : products.length === 0 ? (
              <EmptyState
                icon={Package}
                title="No products found"
                description="Try adjusting your filters or search terms to find what you&rsquo;re looking for."
                actionLabel="Clear Filters"
                onAction={clearFilters}
              />
            ) : (
              <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      id={product.id}
                      name={product.name}
                      price={product.price}
                      originalPrice={product.comparePrice ?? undefined}
                      image={product.images?.[0] ?? ""}
                      rating={product.rating}
                      totalRatings={product.totalRatings}
                      storeName={product.store.name}
                      storeSlug={product.store.slug}
                      isFeatured={product.isFeatured}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <nav className="mt-10 flex items-center justify-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => pushParams({ page: String(page - 1) })}
                      className="border-amber-200 text-amber-700"
                    >
                      <ChevronLeft className="size-4" />
                    </Button>

                    {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                      .filter((p) => {
                        if (pagination.totalPages <= 7) return true;
                        if (p === 1 || p === pagination.totalPages) return true;
                        return Math.abs(p - page) <= 2;
                      })
                      .map((p, idx, arr) => {
                        const showEllipsis = idx > 0 && p - arr[idx - 1] > 1;
                        return (
                          <React.Fragment key={p}>
                            {showEllipsis && (
                              <span className="px-1 text-amber-400">…</span>
                            )}
                            <Button
                              variant={p === page ? "default" : "outline"}
                              size="sm"
                              onClick={() => pushParams({ page: String(p) })}
                              className={
                                p === page
                                  ? "bg-amber-700 text-white hover:bg-amber-800"
                                  : "border-amber-200 text-amber-700"
                              }
                            >
                              {p}
                            </Button>
                          </React.Fragment>
                        );
                      })}

                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= pagination.totalPages}
                      onClick={() => pushParams({ page: String(page + 1) })}
                      className="border-amber-200 text-amber-700"
                    >
                      <ChevronRight className="size-4" />
                    </Button>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
