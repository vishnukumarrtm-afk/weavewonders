"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart,
  Heart,
  Minus,
  Plus,
  Star,
  Truck,
  ShieldCheck,
  RotateCcw,
  ChevronRight,
  Store,
  Send,
  Package,
} from "lucide-react";
import toast from "react-hot-toast";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/shared/ProductCard";
import RatingStars from "@/components/shared/RatingStars";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/lib/auth-context";
import { formatPrice, getProductImage } from "@/lib/helpers";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
interface ReviewUser {
  id: string;
  name: string;
  avatar?: string;
}

interface Review {
  id: string;
  userId: string;
  rating: number;
  comment?: string;
  createdAt: string;
  user: ReviewUser;
}

interface ProductStore {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  rating: number;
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
  description?: string;
  price: number;
  comparePrice?: number;
  stock: number;
  sku?: string;
  images: string[];
  rating: number;
  totalRatings: number;
  totalSold: number;
  isFeatured?: boolean;
  store: ProductStore;
  category: ProductCategory;
  reviews: Review[];
}

interface RelatedProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice?: number;
  images: string[];
  rating: number;
  totalRatings: number;
  isFeatured?: boolean;
  store: { id: string; name: string; slug: string };
  category: { id: string; name: string; slug: string };
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<RelatedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addingToWishlist, setAddingToWishlist] = useState(false);

  /* review form */
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  /* --- fetch product --- */
  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/products/${id}`);
        const json = await res.json();
        if (json.success) {
          setProduct(json.data);
          /* fetch related products from same category */
          const catSlug = json.data.category?.slug;
          if (catSlug) {
            const relRes = await fetch(
              `/api/products?category=${catSlug}&limit=4`
            );
            const relJson = await relRes.json();
            if (relJson.success) {
              setRelated(
                (relJson.products || []).filter((p: RelatedProduct) => p.id !== id).slice(0, 4)
              );
            }
          }
        }
      } catch (err) {
        console.error("Failed to load product", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  /* --- add to cart --- */
  const handleAddToCart = async () => {
    if (!user) {
      toast.error("Please sign in to add items to your cart.");
      return;
    }
    setAddingToCart(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, productId: id, quantity }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Added to cart!");
      } else {
        toast.error(json.error || "Could not add to cart.");
      }
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setAddingToCart(false);
    }
  };

  /* --- add to wishlist --- */
  const handleAddToWishlist = async () => {
    if (!user) {
      toast.error("Please sign in to add items to your wishlist.");
      return;
    }
    setAddingToWishlist(true);
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, productId: id }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Added to wishlist!");
      } else {
        toast.error(json.error || "Could not add to wishlist.");
      }
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setAddingToWishlist(false);
    }
  };

  /* --- submit review --- */
  const handleSubmitReview = async () => {
    if (!user) return;
    if (reviewRating < 1) {
      toast.error("Please select a rating.");
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          productId: id,
          rating: reviewRating,
          comment: reviewComment || undefined,
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Review submitted!");
        setReviewRating(0);
        setReviewComment("");
        // Refresh product to get updated reviews
        const refreshed = await fetch(`/api/products/${id}`);
        const rJson = await refreshed.json();
        if (rJson.success) setProduct(rJson.data);
      } else {
        toast.error(json.error || "Could not submit review.");
      }
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setSubmittingReview(false);
    }
  };

  /* --- loading / not found --- */
  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-amber-50/30">
        <Header />
        <LoadingSpinner className="flex-1 py-32" />
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-screen flex-col bg-amber-50/30">
        <Header />
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <Package className="mx-auto size-16 text-amber-300" />
            <h2 className="mt-4 text-xl font-semibold text-amber-900">
              Product Not Found
            </h2>
            <p className="mt-2 text-amber-600">
              The product you&apos;re looking for doesn&apos;t exist or has been removed.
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

  const discount =
    product.comparePrice && product.comparePrice > product.price
      ? Math.round(
          ((product.comparePrice - product.price) / product.comparePrice) * 100
        )
      : 0;

  const inStock = product.stock > 0;

  return (
    <div className="flex min-h-screen flex-col bg-amber-50/30">
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
        {/* Breadcrumbs */}
        <nav className="mb-6 flex items-center gap-1 text-sm text-amber-600">
          <Link href="/" className="hover:text-amber-800">
            Home
          </Link>
          <ChevronRight className="size-3.5" />
          <Link href="/products" className="hover:text-amber-800">
            Products
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="truncate text-amber-900 font-medium">
            {product.name}
          </span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          {/* ===== IMAGE GALLERY ===== */}
          <div className="space-y-4">
            {/* Main image */}
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-amber-100 bg-white">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedImage}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="size-full"
                >
                  <Image
                    src={getProductImage(product.images, selectedImage)}
                    alt={product.name}
                    fill
                    className="object-contain p-4"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    priority
                  />
                </motion.div>
              </AnimatePresence>

              {discount > 0 && (
                <Badge className="absolute left-3 top-3 bg-red-500 text-white">
                  -{discount}%
                </Badge>
              )}
            </div>

            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`relative size-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                      idx === selectedImage
                        ? "border-amber-600 ring-2 ring-amber-300"
                        : "border-amber-100 hover:border-amber-300"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} ${idx + 1}`}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ===== PRODUCT INFO ===== */}
          <div className="space-y-6">
            {/* Category */}
            <Link href={`/products?category=${product.category.slug}`}>
              <Badge
                variant="secondary"
                className="bg-amber-100 text-amber-700 hover:bg-amber-200"
              >
                {product.category.name}
              </Badge>
            </Link>

            <h1 className="text-2xl font-bold text-amber-950 sm:text-3xl">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-3">
              <RatingStars rating={product.rating} size="md" />
              <span className="text-sm text-amber-700">
                {product.rating.toFixed(1)} ({product.totalRatings} review
                {product.totalRatings !== 1 && "s"})
              </span>
              {product.totalSold > 0 && (
                <span className="text-xs text-amber-500">
                  · {product.totalSold} sold
                </span>
              )}
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-amber-900">
                {formatPrice(product.price)}
              </span>
              {product.comparePrice && product.comparePrice > product.price && (
                <span className="text-lg text-amber-400 line-through">
                  {formatPrice(product.comparePrice)}
                </span>
              )}
              {discount > 0 && (
                <Badge className="bg-green-100 text-green-700">
                  Save {discount}%
                </Badge>
              )}
            </div>

            <Separator className="bg-amber-100" />

            {/* Stock */}
            <div className="flex items-center gap-2">
              <span
                className={`inline-block size-2.5 rounded-full ${
                  inStock ? "bg-green-500" : "bg-red-500"
                }`}
              />
              <span
                className={`text-sm font-medium ${
                  inStock ? "text-green-700" : "text-red-600"
                }`}
              >
                {inStock ? `In Stock (${product.stock} available)` : "Out of Stock"}
              </span>
            </div>

            {/* Quantity */}
            {inStock && (
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-amber-800">Quantity</span>
                <div className="flex items-center rounded-lg border border-amber-200">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="flex size-10 items-center justify-center text-amber-600 transition-colors hover:bg-amber-50"
                  >
                    <Minus className="size-4" />
                  </button>
                  <span className="w-12 text-center text-sm font-medium text-amber-900">
                    {quantity}
                  </span>
                  <button
                    onClick={() =>
                      setQuantity(Math.min(product.stock, quantity + 1))
                    }
                    className="flex size-10 items-center justify-center text-amber-600 transition-colors hover:bg-amber-50"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3">
              <Button
                size="lg"
                disabled={!inStock || addingToCart}
                onClick={handleAddToCart}
                className="h-12 flex-1 bg-amber-700 text-white hover:bg-amber-800 disabled:opacity-50"
              >
                <ShoppingCart className="mr-2 size-5" />
                {addingToCart ? "Adding…" : "Add to Cart"}
              </Button>
              <Button
                size="lg"
                disabled={!inStock}
                onClick={() => {
                  handleAddToCart().then(() => router.push("/dashboard/cart"));
                }}
                className="h-12 flex-1 bg-orange-600 text-white hover:bg-orange-700 disabled:opacity-50"
              >
                Buy Now
              </Button>
              <Button
                size="lg"
                variant="outline"
                disabled={addingToWishlist}
                onClick={handleAddToWishlist}
                className="h-12 border-amber-300 text-amber-700 hover:bg-amber-50"
              >
                <Heart className="size-5" />
              </Button>
            </div>

            {/* Trust signals */}
            <div className="grid grid-cols-3 gap-4 rounded-xl border border-amber-100 bg-white p-4">
              {[
                { icon: Truck, label: "Free Shipping" },
                { icon: ShieldCheck, label: "Authentic" },
                { icon: RotateCcw, label: "Easy Returns" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col items-center gap-1.5 text-center"
                >
                  <item.icon className="size-5 text-amber-600" />
                  <span className="text-xs font-medium text-amber-800">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Description */}
            {product.description && (
              <div>
                <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-amber-900">
                  Description
                </h3>
                <p className="whitespace-pre-line text-sm leading-relaxed text-amber-700">
                  {product.description}
                </p>
              </div>
            )}

            <Separator className="bg-amber-100" />

            {/* Store Info Card */}
            <div className="rounded-xl border border-amber-100 bg-white p-5">
              <div className="flex items-center gap-4">
                <div className="flex size-14 items-center justify-center overflow-hidden rounded-xl bg-amber-100">
                  {product.store.logo ? (
                    <Image
                      src={product.store.logo}
                      alt={product.store.name}
                      width={56}
                      height={56}
                      className="size-full object-cover"
                    />
                  ) : (
                    <Store className="size-6 text-amber-600" />
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-amber-950">
                    {product.store.name}
                  </h4>
                  <div className="flex items-center gap-1 text-sm text-amber-600">
                    <Star className="size-3.5 fill-amber-400 text-amber-400" />
                    {product.store.rating.toFixed(1)}
                  </div>
                </div>
                <Link href={`/store/${product.store.slug}`}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-amber-300 text-amber-700 hover:bg-amber-50"
                  >
                    Visit Store
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* ===== REVIEWS SECTION ===== */}
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-amber-950">
            Customer Reviews ({product.reviews.length})
          </h2>

          {/* Write review form */}
          {user ? (
            <div className="mt-6 rounded-xl border border-amber-100 bg-white p-6">
              <h3 className="mb-4 font-semibold text-amber-900">
                Write a Review
              </h3>
              <div className="mb-4">
                <span className="mb-1.5 block text-sm text-amber-700">
                  Your Rating
                </span>
                <RatingStars
                  rating={reviewRating}
                  size="lg"
                  interactive
                  onRatingChange={setReviewRating}
                />
              </div>
              <Textarea
                placeholder="Share your experience with this product…"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                rows={4}
                className="border-amber-200 text-sm placeholder:text-amber-400 focus-visible:border-amber-400 focus-visible:ring-amber-200/50"
              />
              <Button
                onClick={handleSubmitReview}
                disabled={submittingReview || reviewRating < 1}
                className="mt-3 bg-amber-700 text-white hover:bg-amber-800 disabled:opacity-50"
              >
                <Send className="mr-2 size-4" />
                {submittingReview ? "Submitting…" : "Submit Review"}
              </Button>
            </div>
          ) : (
            <p className="mt-4 text-sm text-amber-600">
              <Link href="/auth/login" className="font-medium text-orange-600 underline">
                Sign in
              </Link>{" "}
              to write a review.
            </p>
          )}

          {/* Review list */}
          <div className="mt-8 space-y-6">
            {product.reviews.length === 0 ? (
              <p className="py-8 text-center text-sm text-amber-500">
                No reviews yet. Be the first to review this product!
              </p>
            ) : (
              product.reviews.map((review) => (
                <div
                  key={review.id}
                  className="rounded-xl border border-amber-100 bg-white p-5"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-sm font-semibold text-amber-700">
                      {review.user.avatar ? (
                        <Image
                          src={review.user.avatar}
                          alt={review.user.name}
                          width={40}
                          height={40}
                          className="size-full rounded-full object-cover"
                        />
                      ) : (
                        review.user.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2)
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-amber-900">
                          {review.user.name}
                        </span>
                        <span className="text-xs text-amber-500">
                          {new Date(review.createdAt).toLocaleDateString("en-IN", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                      <RatingStars rating={review.rating} size="sm" className="mt-1" />
                      {review.comment && (
                        <p className="mt-2 text-sm leading-relaxed text-amber-700">
                          {review.comment}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* ===== RELATED PRODUCTS ===== */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold text-amber-950">
              You May Also Like
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard
                  key={p.id}
                  id={p.id}
                  name={p.name}
                  price={p.price}
                  originalPrice={p.comparePrice ?? undefined}
                  image={p.images?.[0] ?? ""}
                  rating={p.rating}
                  totalRatings={p.totalRatings}
                  storeName={p.store.name}
                  storeSlug={p.store.slug}
                  isFeatured={p.isFeatured}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
