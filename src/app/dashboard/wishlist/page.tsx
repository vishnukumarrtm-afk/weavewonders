"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/lib/auth-context";
import { formatPrice, getProductImage } from "@/lib/helpers";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import RatingStars from "@/components/shared/RatingStars";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface WishlistProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice?: number;
  images: string[];
  rating: number;
  totalRatings: number;
  stock: number;
  isActive: boolean;
  store: {
    id: string;
    name: string;
    slug: string;
    logo?: string;
  };
}

interface WishlistItem {
  id: string;
  userId: string;
  productId: string;
  createdAt: string;
  product: WishlistProduct;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.9, transition: { duration: 0.2 } },
};

export default function WishlistPage() {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchWishlist = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/wishlist?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setWishlist(data.data || []);
      }
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      toast.error("Failed to load wishlist");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const removeFromWishlist = async (itemId: string) => {
    setProcessingId(itemId);
    try {
      const res = await fetch(`/api/wishlist?id=${itemId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setWishlist((prev) => prev.filter((w) => w.id !== itemId));
        toast.success("Removed from wishlist");
      } else {
        toast.error("Failed to remove from wishlist");
      }
    } catch {
      toast.error("Failed to remove from wishlist");
    } finally {
      setProcessingId(null);
    }
  };

  const moveToCart = async (item: WishlistItem) => {
    setProcessingId(item.id);
    try {
      // Add to cart
      const cartRes = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.id,
          productId: item.productId,
          quantity: 1,
        }),
      });

      if (cartRes.ok) {
        // Remove from wishlist
        const wishlistRes = await fetch(`/api/wishlist?id=${item.id}`, {
          method: "DELETE",
        });
        if (wishlistRes.ok) {
          setWishlist((prev) => prev.filter((w) => w.id !== item.id));
        }
        toast.success("Moved to cart");
      } else {
        toast.error("Failed to add to cart");
      }
    } catch {
      toast.error("Failed to move to cart");
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <motion.div
        variants={itemVariants}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-amber-900 md:text-3xl">
            My Wishlist
          </h1>
          <p className="mt-1 text-sm text-amber-500">
            {wishlist.length} {wishlist.length === 1 ? "item" : "items"} saved
          </p>
        </div>
      </motion.div>

      {wishlist.length === 0 ? (
        <motion.div variants={itemVariants}>
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Save products you love to your wishlist. They'll show up here so you can easily find them later."
            actionLabel="Browse Products"
            actionHref="/products"
          />
        </motion.div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {wishlist.map((item) => {
              const product = item.product;
              const outOfStock = product.stock <= 0;
              const discount =
                product.comparePrice && product.comparePrice > product.price
                  ? Math.round(
                      ((product.comparePrice - product.price) /
                        product.comparePrice) *
                        100
                    )
                  : 0;

              return (
                <motion.div
                  key={item.id}
                  variants={itemVariants}
                  exit="exit"
                  layout
                >
                  <Card className="group relative overflow-hidden border-amber-100 shadow-sm transition-shadow hover:shadow-md">
                    {/* Product Image */}
                    <Link href={`/product/${product.id}`}>
                      <div className="relative aspect-square overflow-hidden bg-amber-50">
                        <Image
                            src={getProductImage(product.images)}
                            alt={product.name}
                            fill
                            className="object-cover transition-transform group-hover:scale-105"
                          />
                        {/* Badges */}
                        <div className="absolute left-2 top-2 flex flex-col gap-1">
                          {outOfStock && (
                            <Badge variant="destructive" className="text-xs">
                              Out of Stock
                            </Badge>
                          )}
                          {discount > 0 && (
                            <Badge className="bg-green-600 text-xs text-white">
                              {discount}% OFF
                            </Badge>
                          )}
                        </div>
                      </div>
                    </Link>

                    <CardContent className="space-y-3 p-4">
                      {/* Store Name */}
                      <p className="text-xs text-amber-500">
                        {product.store.name}
                      </p>

                      {/* Product Name */}
                      <Link href={`/product/${product.id}`}>
                        <h3 className="line-clamp-2 text-sm font-semibold text-amber-900 hover:text-amber-700">
                          {product.name}
                        </h3>
                      </Link>

                      {/* Rating */}
                      <div className="flex items-center gap-1">
                        <RatingStars rating={product.rating} size="sm" />
                        <span className="text-xs text-amber-500">
                          ({product.totalRatings})
                        </span>
                      </div>

                      {/* Price */}
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-amber-900">
                          {formatPrice(product.price)}
                        </span>
                        {product.comparePrice &&
                          product.comparePrice > product.price && (
                            <span className="text-xs text-amber-400 line-through">
                              {formatPrice(product.comparePrice)}
                            </span>
                          )}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Button
                          className="flex-1 gap-1.5 bg-amber-700 text-xs text-white hover:bg-amber-800"
                          size="sm"
                          onClick={() => moveToCart(item)}
                          disabled={
                            outOfStock || processingId === item.id
                          }
                        >
                          <ShoppingCart className="size-3.5" />
                          {outOfStock ? "Out of Stock" : "Move to Cart"}
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          className="size-8 shrink-0 border-red-200 text-red-400 hover:bg-red-50 hover:text-red-600"
                          onClick={() => removeFromWishlist(item.id)}
                          disabled={processingId === item.id}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
