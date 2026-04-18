"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Star,
  MapPin,
  Phone,
  Mail,
  UserPlus,
  UserCheck,
  Store as StoreIcon,
  Package,
} from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/shared/ProductCard";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface StoreCategory {
  id: string;
  name: string;
  slug: string;
}

interface StoreProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice?: number;
  images: string[];
  rating: number;
  totalRatings: number;
  isFeatured?: boolean;
  category: StoreCategory;
}

interface StoreWorkerUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

interface StoreWorker {
  user: StoreWorkerUser;
}

interface StoreData {
  id: string;
  name: string;
  slug: string;
  description?: string;
  banner?: string;
  logo?: string;
  phone?: string;
  email?: string;
  address?: string;
  rating: number;
  totalRatings: number;
  followers: number;
  isOpen: boolean;
  createdAt: string;
  worker: StoreWorker;
  products: StoreProduct[];
  _count: { products: number; orders: number };
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function StorePage() {
  const { id } = useParams<{ id: string }>();

  const [store, setStore] = useState<StoreData | null>(null);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sort, setSort] = useState<string>("newest");

  /* --- fetch store --- */
  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/stores/${id}`);
        const json = await res.json();
        if (json.success) setStore(json.data);
      } catch (err) {
        console.error("Failed to load store", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-amber-50/30">
        <Header />
        <LoadingSpinner className="flex-1 py-32" />
        <Footer />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="flex min-h-screen flex-col bg-amber-50/30">
        <Header />
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <StoreIcon className="mx-auto size-16 text-amber-300" />
            <h2 className="mt-4 text-xl font-semibold text-amber-900">
              Store Not Found
            </h2>
            <p className="mt-2 text-amber-600">
              The store you&apos;re looking for doesn&apos;t exist.
            </p>
            <Link href="/products">
              <Button className="mt-6 bg-amber-700 text-white hover:bg-amber-800">
                Browse Products
              </Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  /* --- derive unique categories from store products --- */
  const uniqueCategories = Array.from(
    new Map(
      store.products.map((p) => [p.category.id, p.category])
    ).values()
  );

  /* --- filter & sort products --- */
  let filtered = [...store.products];

  if (categoryFilter && categoryFilter !== "all") {
    filtered = filtered.filter((p) => p.category.slug === categoryFilter);
  }

  switch (sort) {
    case "price_asc":
      filtered.sort((a, b) => a.price - b.price);
      break;
    case "price_desc":
      filtered.sort((a, b) => b.price - a.price);
      break;
    case "popular":
      filtered.sort((a, b) => b.rating - a.rating);
      break;
    default: // newest – already ordered by createdAt desc from API
      break;
  }

  return (
    <div className="flex min-h-screen flex-col bg-amber-50/30">
      <Header />

      {/* ===== STORE BANNER ===== */}
      <div className="relative h-48 overflow-hidden bg-linear-to-br from-amber-200 to-orange-200 sm:h-64">
        {store.banner ? (
          <Image
            src={store.banner}
            alt={`${store.name} banner`}
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
        ) : (
          <div className="absolute inset-0 bg-linear-to-br from-amber-600 via-orange-500 to-amber-700" />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent" />
      </div>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4">
        {/* ===== STORE INFO HEADER ===== */}
        <div className="relative -mt-16 mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:gap-6">
          {/* Logo */}
          <div className="relative z-10 flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-amber-50 shadow-lg sm:size-32">
            {store.logo ? (
              <Image
                src={store.logo}
                alt={store.name}
                width={128}
                height={128}
                className="size-full object-cover"
              />
            ) : (
              <span className="text-4xl font-bold text-amber-700">
                {store.name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          {/* Meta */}
          <div className="flex-1 pt-2 sm:pt-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-amber-950 sm:text-3xl">
                {store.name}
              </h1>
              {store.isOpen ? (
                <Badge className="bg-green-100 text-green-700">Open</Badge>
              ) : (
                <Badge variant="secondary" className="bg-red-100 text-red-600">
                  Closed
                </Badge>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-amber-700">
              <span className="flex items-center gap-1">
                <Star className="size-4 fill-amber-400 text-amber-400" />
                {store.rating.toFixed(1)} ({store.totalRatings} ratings)
              </span>
              <span className="flex items-center gap-1">
                <Package className="size-4" />
                {store._count.products} Products
              </span>
              <span className="flex items-center gap-1">
                <UserCheck className="size-4" />
                {store.followers} Followers
              </span>
            </div>

            {store.description && (
              <p className="mt-3 max-w-2xl text-sm text-amber-600">
                {store.description}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 sm:shrink-0">
            {store.email && (
              <a href={`mailto:${store.email}`}>
                <Button
                  variant="outline"
                  className="border-amber-300 text-amber-700 hover:bg-amber-50"
                >
                  <Mail className="mr-2 size-4" />
                  Contact
                </Button>
              </a>
            )}
            <Button
              onClick={() => setFollowing(!following)}
              className={
                following
                  ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                  : "bg-amber-700 text-white hover:bg-amber-800"
              }
            >
              {following ? (
                <>
                  <UserCheck className="mr-2 size-4" /> Following
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 size-4" /> Follow
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Store contact info bar */}
        {(store.address || store.phone || store.email) && (
          <div className="mb-8 flex flex-wrap gap-6 rounded-xl border border-amber-100 bg-white p-4 text-sm text-amber-700">
            {store.address && (
              <span className="flex items-center gap-1.5">
                <MapPin className="size-4 text-amber-500" />
                {store.address}
              </span>
            )}
            {store.phone && (
              <a
                href={`tel:${store.phone}`}
                className="flex items-center gap-1.5 hover:text-amber-900"
              >
                <Phone className="size-4 text-amber-500" />
                {store.phone}
              </a>
            )}
            {store.email && (
              <a
                href={`mailto:${store.email}`}
                className="flex items-center gap-1.5 hover:text-amber-900"
              >
                <Mail className="size-4 text-amber-500" />
                {store.email}
              </a>
            )}
          </div>
        )}

        {/* ===== PRODUCTS SECTION ===== */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-amber-950">
            Products ({filtered.length})
          </h2>
          <div className="flex items-center gap-3">
            {/* Category filter */}
            {uniqueCategories.length > 1 && (
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="h-9 w-44 border-amber-200 bg-white text-sm">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {uniqueCategories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.slug}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {/* Sort */}
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="h-9 w-44 border-amber-200 bg-white text-sm">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="price_asc">Price: Low → High</SelectItem>
                <SelectItem value="price_desc">Price: High → Low</SelectItem>
                <SelectItem value="popular">Most Popular</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No products yet"
            description="This store hasn't listed any products matching your filter."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                price={product.price}
                originalPrice={product.comparePrice ?? undefined}
                image={product.images?.[0] ?? ""}
                rating={product.rating}
                totalRatings={product.totalRatings}
                storeName={store.name}
                storeSlug={store.slug}
                isFeatured={product.isFeatured}
              />
            ))}
          </div>
        )}

        <div className="py-12" />
      </main>

      <Footer />
    </div>
  );
}
