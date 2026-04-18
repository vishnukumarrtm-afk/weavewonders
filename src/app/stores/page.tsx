"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Store, Search } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import StoreCard from "@/components/shared/StoreCard";
import { Input } from "@/components/ui/input";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface StoreItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  banner?: string;
  rating: number;
  totalRatings: number;
  _count: { products: number };
}

/* ------------------------------------------------------------------ */
/*  Animation helpers                                                  */
/* ------------------------------------------------------------------ */
const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function StoresPage() {
  const [stores, setStores] = useState<StoreItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchStores = async (query?: string) => {
    try {
      setLoading(true);
      const url = query
        ? `/api/stores?search=${encodeURIComponent(query)}`
        : "/api/stores";
      const res = await fetch(url);
      const json = await res.json();
      if (json.success) setStores(json.data || []);
    } catch (err) {
      console.error("Failed to load stores", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchStores(search);
  };

  return (
    <div className="min-h-screen bg-amber-50/30">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-amber-800 via-amber-700 to-amber-900 py-16">
        <div className="absolute inset-0 opacity-10">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
              backgroundSize: "32px 32px",
            }}
          />
        </div>
        <div className="container relative mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-2 text-sm font-medium text-amber-100 backdrop-blur-sm">
              <Store className="size-4" />
              Browse Our Stores
            </div>
            <h1 className="text-4xl font-bold text-white md:text-5xl">
              Discover Artisan{" "}
              <span className="text-amber-200">Stores</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-amber-100">
              Explore handpicked stores offering the finest handloom sarees and
              traditional textiles from skilled weavers across India.
            </p>

            {/* Search */}
            <form
              onSubmit={handleSearch}
              className="mx-auto mt-8 flex max-w-md items-center gap-2"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-amber-400" />
                <Input
                  type="text"
                  placeholder="Search stores..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="border-amber-600/50 bg-white/10 pl-10 text-white placeholder:text-amber-200/60 focus-visible:ring-amber-300"
                />
              </div>
              <button
                type="submit"
                className="rounded-md bg-amber-200 px-4 py-2 text-sm font-semibold text-amber-900 transition-colors hover:bg-amber-100"
              >
                Search
              </button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Store Grid */}
      <section className="container mx-auto px-4 py-12">
        {loading ? (
          <LoadingSpinner />
        ) : stores.length === 0 ? (
          <EmptyState
            icon={Store}
            title="No stores found"
            description="There are no stores matching your search. Try a different keyword."
          />
        ) : (
          <>
            <p className="mb-6 text-sm text-amber-600">
              Showing {stores.length} store{stores.length !== 1 && "s"}
            </p>
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              {stores.map((store) => (
                <motion.div key={store.id} variants={fadeInUp}>
                  <StoreCard
                    id={store.id}
                    name={store.name}
                    slug={store.slug}
                    logo={store.logo}
                    banner={store.banner}
                    rating={store.rating}
                    totalRatings={store.totalRatings}
                    productCount={store._count.products}
                  />
                </motion.div>
              ))}
            </motion.div>
          </>
        )}
      </section>

      <Footer />
    </div>
  );
}
