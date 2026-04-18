"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ShieldCheck,
  Handshake,
  BadgeIndianRupee,
  Award,
  Sparkles,
  Store,
  ChevronRight,
} from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/shared/ProductCard";
import StoreCard from "@/components/shared/StoreCard";
import SearchBar from "@/components/shared/SearchBar";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";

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
  store: ProductStore;
  category: ProductCategory;
}

interface StoreItem {
  id: string;
  name: string;
  slug: string;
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
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0 },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [stores, setStores] = useState<StoreItem[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingStores, setLoadingStores] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/categories");
        const json = await res.json();
        if (json.success) setCategories(json.categories || []);
      } catch (err) {
        console.error("Failed to load categories", err);
      } finally {
        setLoadingCategories(false);
      }
    };

    const fetchProducts = async () => {
      try {
        const res = await fetch("/api/products?featured=true&limit=8");
        const json = await res.json();
        if (json.success) setProducts(json.products || []);
      } catch (err) {
        console.error("Failed to load products", err);
      } finally {
        setLoadingProducts(false);
      }
    };

    const fetchStores = async () => {
      try {
        const res = await fetch("/api/stores?limit=4");
        const json = await res.json();
        if (json.success) setStores((json.data || []).slice(0, 4));
      } catch (err) {
        console.error("Failed to load stores", err);
      } finally {
        setLoadingStores(false);
      }
    };

    fetchCategories();
    fetchProducts();
    fetchStores();
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-amber-50/30">
      <Header />

      {/* ===== HERO SECTION ===== */}
      <section className="relative overflow-hidden bg-linear-to-br from-amber-900 via-amber-800 to-orange-900">
        {/* decorative fabric texture overlay */}
        {/* decorative gradient overlay */}
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-amber-950/70 to-transparent" />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:py-32 lg:py-40">
          <div className="flex items-center justify-between gap-10">
            {/* Left: Text content */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-2xl"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/20 px-3 py-1 text-sm font-medium text-orange-200 backdrop-blur-sm">
                <Sparkles className="size-3.5" />
                India&apos;s Handloom Heritage
              </span>

              <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                Authentic Handloom{" "}
                <span className="text-orange-300">Textiles</span>
              </h1>

              <p className="mt-5 max-w-lg text-lg leading-relaxed text-amber-200/90">
                Empowering traditional weavers by bringing their exquisite
                handloom creations directly to you. Every thread tells a story of
                heritage and craftsmanship.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link href="/products">
                  <Button
                    size="lg"
                    className="h-12 bg-orange-500 px-8 text-base font-semibold text-white shadow-lg shadow-orange-600/30 hover:bg-orange-600"
                  >
                    Shop Now
                    <ArrowRight className="ml-2 size-4" />
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-12 border-amber-400/40 bg-white/10 px-8 text-base font-semibold text-white backdrop-blur-sm hover:bg-white/20 hover:text-white"
                  >
                    Become a Seller
                  </Button>
                </Link>
              </div>
            </motion.div>

            {/* Right: Logo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="hidden shrink-0 lg:block"
            >
              <div className="relative size-64 xl:size-80">
                <div className="absolute inset-0 rounded-full bg-orange-400/10 blur-3xl" />
                <Image
                  src="/logo.png"
                  alt="WeaveWonders"
                  width={320}
                  height={320}
                  className="relative size-full rounded-3xl object-contain drop-shadow-2xl"
                  priority
                />
              </div>
            </motion.div>
          </div>
        </div>

        {/* wave divider */}
        <div className="absolute bottom-0 left-0 w-full">
          <svg viewBox="0 0 1440 60" fill="none" className="w-full">
            <path
              d="M0 60V30C240 0 480 0 720 30C960 60 1200 60 1440 30V60H0Z"
              className="fill-amber-50/30"
            />
          </svg>
        </div>
      </section>

      {/* ===== SEARCH SECTION ===== */}
      <section className="relative z-10 -mt-6 px-4">
        <div className="mx-auto max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="rounded-2xl bg-white p-4 shadow-xl shadow-amber-200/30"
          >
            <SearchBar
              categories={categories.map((c) => ({
                id: c.slug,
                name: c.name,
              }))}
            />
          </motion.div>
        </div>
      </section>

      {/* ===== CATEGORIES SECTION ===== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:py-20">
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h2 className="text-3xl font-bold text-amber-950 sm:text-4xl">
            Shop by Category
          </h2>
          <p className="mt-2 text-amber-700">
            Explore our curated collections of traditional handloom textiles
          </p>
        </motion.div>

        {loadingCategories ? (
          <LoadingSpinner className="mt-12" />
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
          >
            {categories.map((cat) => (
              <motion.div key={cat.id} variants={fadeInUp} transition={{ duration: 0.5 }}>
                <Link href={`/products?category=${cat.slug}`}>
                  <div className="group relative flex flex-col items-center overflow-hidden rounded-2xl border border-amber-100 bg-white p-6 shadow-sm transition-all hover:border-amber-300 hover:shadow-lg">
                    <div className="flex size-16 items-center justify-center rounded-full bg-linear-to-br from-amber-100 to-orange-100">
                      {cat.image ? (
                        <Image
                          src={cat.image}
                          alt={cat.name}
                          width={40}
                          height={40}
                          className="size-10 rounded-full object-cover"
                        />
                      ) : (
                        <Store className="size-7 text-amber-600" />
                      )}
                    </div>
                    <h3 className="mt-4 text-center text-sm font-semibold text-amber-900 group-hover:text-amber-700">
                      {cat.name}
                    </h3>
                    <span className="mt-1 text-xs text-amber-500">
                      {cat._count.products} product{cat._count.products !== 1 && "s"}
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      {/* ===== FEATURED PRODUCTS SECTION ===== */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="flex items-end justify-between"
          >
            <div>
              <h2 className="text-3xl font-bold text-amber-950 sm:text-4xl">
                Featured Products
              </h2>
              <p className="mt-2 text-amber-700">
                Handpicked selections from our finest artisans
              </p>
            </div>
            <Link
              href="/products?featured=true"
              className="hidden items-center gap-1 text-sm font-medium text-orange-600 hover:text-orange-700 sm:flex"
            >
              View All <ChevronRight className="size-4" />
            </Link>
          </motion.div>

          {loadingProducts ? (
            <LoadingSpinner className="mt-12" />
          ) : (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.05 }}
              className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              {products.map((product) => (
                <motion.div
                  key={product.id}
                  variants={fadeInUp}
                  transition={{ duration: 0.5 }}
                >
                  <ProductCard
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
                </motion.div>
              ))}
            </motion.div>
          )}

          <div className="mt-8 text-center sm:hidden">
            <Link href="/products?featured=true">
              <Button
                variant="outline"
                className="border-amber-300 text-amber-800 hover:bg-amber-50"
              >
                View All Products <ChevronRight className="ml-1 size-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== FEATURED STORES SECTION ===== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:py-20">
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="flex items-end justify-between"
        >
          <div>
            <h2 className="text-3xl font-bold text-amber-950 sm:text-4xl">
              Featured Stores
            </h2>
            <p className="mt-2 text-amber-700">
              Discover workshops run by master weavers
            </p>
          </div>
          <Link
            href="/stores"
            className="hidden items-center gap-1 text-sm font-medium text-orange-600 hover:text-orange-700 sm:flex"
          >
            All Stores <ChevronRight className="size-4" />
          </Link>
        </motion.div>

        {loadingStores ? (
          <LoadingSpinner className="mt-12" />
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {stores.map((store) => (
              <motion.div
                key={store.id}
                variants={fadeInUp}
                transition={{ duration: 0.5 }}
              >
                <StoreCard
                  id={store.id}
                  name={store.name}
                  slug={store.slug}
                  logo={store.logo ?? undefined}
                  banner={store.banner ?? undefined}
                  rating={store.rating}
                  totalRatings={store.totalRatings}
                  productCount={store._count.products}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      {/* ===== PROMOTIONAL BANNER ===== */}
      <motion.section
        variants={fadeInUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden bg-linear-to-r from-amber-800 via-orange-700 to-amber-800"
      >
        <div className="pointer-events-none absolute inset-0 opacity-10">
          <div className="absolute -left-24 -top-24 size-64 rounded-full bg-orange-400/40 blur-3xl" />
          <div className="absolute -bottom-24 -right-24 size-64 rounded-full bg-amber-300/40 blur-3xl" />
        </div>
        <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 py-16 text-center sm:py-20">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Join Our Weaver Community
          </h2>
          <p className="max-w-xl text-lg text-amber-200/90">
            Are you an artisan or weaver? Showcase your craft to thousands of
            customers. Fair prices, timely payments, and full creative control.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/contact">
              <Button
                size="lg"
                className="h-12 bg-white px-8 text-base font-semibold text-amber-900 hover:bg-amber-50"
              >
                Start Selling Today
                <ArrowRight className="ml-2 size-4" />
              </Button>
            </Link>
            <Link href="/about">
              <Button
                size="lg"
                variant="outline"
                className="h-12 border-white/30 bg-transparent px-8 text-base font-semibold text-white hover:bg-white/10 hover:text-white"
              >
                Learn More
              </Button>
            </Link>
          </div>
        </div>
      </motion.section>

      {/* ===== WHY CHOOSE US ===== */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h2 className="text-3xl font-bold text-amber-950 sm:text-4xl">
              Why Choose WeaveWonders
            </h2>
            <p className="mt-2 text-amber-700">
              A marketplace built on trust, tradition, and transparency
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4"
          >
            {[
              {
                icon: ShieldCheck,
                title: "Authentic Handloom",
                desc: "Every product is verified for genuine handloom craftsmanship with GI tags where applicable.",
              },
              {
                icon: Handshake,
                title: "Direct from Weavers",
                desc: "Buy directly from artisans — no middlemen. More value for you, better earnings for them.",
              },
              {
                icon: BadgeIndianRupee,
                title: "Fair Prices",
                desc: "Transparent pricing ensures weavers receive fair compensation for their painstaking artistry.",
              },
              {
                icon: Award,
                title: "Quality Assured",
                desc: "Rigorous quality checks at every stage guarantee you receive only the finest textiles.",
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                variants={fadeInUp}
                transition={{ duration: 0.5 }}
                className="flex flex-col items-center rounded-2xl border border-amber-100 bg-amber-50/50 p-8 text-center transition-shadow hover:shadow-lg"
              >
                <div className="flex size-14 items-center justify-center rounded-full bg-linear-to-br from-orange-500 to-amber-600 text-white shadow-md">
                  <item.icon className="size-6" />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-amber-950">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-amber-700">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
