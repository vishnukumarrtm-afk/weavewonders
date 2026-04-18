"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Store, Layers } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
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
export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/categories");
        const json = await res.json();
        if (json.success) setCategories(json.categories || []);
      } catch (err) {
        console.error("Failed to load categories", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-amber-50/30">
      <Header />

      {/* Hero */}
      <section className="bg-linear-to-br from-amber-800 to-orange-800 px-4 py-16 text-center sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
            Browse Categories
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-amber-200/90">
            Explore our wide range of traditional handloom textile categories —
            from luxurious silk sarees to everyday cotton wonders.
          </p>
        </motion.div>
      </section>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12">
        {loading ? (
          <LoadingSpinner className="py-20" />
        ) : categories.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="No categories found"
            description="Categories are being set up. Please check back soon."
          />
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {categories.map((cat) => (
              <motion.div
                key={cat.id}
                variants={fadeInUp}
                transition={{ duration: 0.5 }}
              >
                <Link href={`/products?category=${cat.slug}`}>
                  <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-amber-100 bg-white shadow-sm transition-all hover:border-amber-300 hover:shadow-lg">
                    {/* Image area */}
                    <div className="relative aspect-4/3 overflow-hidden bg-linear-to-br from-amber-100 to-orange-100">
                      {cat.image ? (
                        <Image
                          src={cat.image}
                          alt={cat.name}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center">
                          <Store className="size-16 text-amber-300" />
                        </div>
                      )}
                      {/* Overlay */}
                      <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                    </div>

                    {/* Info */}
                    <div className="p-5">
                      <h3 className="text-lg font-semibold text-amber-950 group-hover:text-amber-700 transition-colors">
                        {cat.name}
                      </h3>
                      {cat.description && (
                        <p className="mt-1 line-clamp-2 text-sm text-amber-600">
                          {cat.description}
                        </p>
                      )}
                      <span className="mt-3 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800">
                        {cat._count.products} product
                        {cat._count.products !== 1 && "s"}
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>

      <Footer />
    </div>
  );
}
