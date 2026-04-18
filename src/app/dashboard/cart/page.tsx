"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart,
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  Store,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/lib/auth-context";
import { formatPrice, getProductImage } from "@/lib/helpers";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface CartProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  comparePrice?: number;
  images: string[];
  stock: number;
  store: {
    id: string;
    name: string;
    slug: string;
    logo?: string;
  };
}

interface CartItem {
  id: string;
  userId: string;
  productId: string;
  quantity: number;
  product: CartProduct;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 20, transition: { duration: 0.2 } },
};

export default function CartPage() {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchCart = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/cart?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setCartItems(data.data || []);
      }
    } catch (error) {
      console.error("Error fetching cart:", error);
      toast.error("Failed to load cart");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const updateQuantity = async (item: CartItem, newQuantity: number) => {
    if (newQuantity < 1 || newQuantity > item.product.stock) return;
    setUpdatingId(item.id);
    try {
      const res = await fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, quantity: newQuantity }),
      });
      if (res.ok) {
        setCartItems((prev) =>
          prev.map((ci) =>
            ci.id === item.id ? { ...ci, quantity: newQuantity } : ci
          )
        );
      } else {
        toast.error("Failed to update quantity");
      }
    } catch {
      toast.error("Failed to update quantity");
    } finally {
      setUpdatingId(null);
    }
  };

  const removeItem = async (itemId: string) => {
    setUpdatingId(itemId);
    try {
      const res = await fetch(`/api/cart?id=${itemId}`, { method: "DELETE" });
      if (res.ok) {
        setCartItems((prev) => prev.filter((ci) => ci.id !== itemId));
        toast.success("Item removed from cart");
      } else {
        toast.error("Failed to remove item");
      }
    } catch {
      toast.error("Failed to remove item");
    } finally {
      setUpdatingId(null);
    }
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const shippingFee = subtotal >= 500 ? 0 : 49;
  const total = subtotal + shippingFee;

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-amber-900 md:text-3xl">
          Shopping Cart
        </h1>
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Looks like you haven't added anything to your cart yet. Browse our products and find something you love!"
          actionLabel="Browse Products"
          actionHref="/products"
        />
      </div>
    );
  }

  // Group items by store
  const storeGroups = cartItems.reduce<Record<string, CartItem[]>>(
    (groups, item) => {
      const storeId = item.product.store.id;
      if (!groups[storeId]) groups[storeId] = [];
      groups[storeId].push(item);
      return groups;
    },
    {}
  );

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <motion.h1
        variants={itemVariants}
        className="text-2xl font-bold text-amber-900 md:text-3xl"
      >
        Shopping Cart
        <span className="ml-2 text-base font-normal text-amber-500">
          ({cartItems.length} {cartItems.length === 1 ? "item" : "items"})
        </span>
      </motion.h1>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="space-y-6 lg:col-span-2">
          {Object.entries(storeGroups).map(([storeId, items]) => (
            <motion.div key={storeId} variants={itemVariants}>
              <Card className="border-amber-100 shadow-sm">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Store className="size-4 text-amber-600" />
                    <CardTitle className="text-sm font-semibold text-amber-800">
                      {items[0].product.store.name}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <AnimatePresence mode="popLayout">
                    {items.map((item) => (
                      <motion.div
                        key={item.id}
                        variants={itemVariants}
                        exit="exit"
                        layout
                        className="flex gap-4 rounded-lg border border-amber-50 bg-white p-3"
                      >
                        {/* Product Image */}
                        <Link
                          href={`/product/${item.product.id}`}
                          className="shrink-0"
                        >
                          <div className="relative size-20 overflow-hidden rounded-lg bg-amber-50 sm:size-24">
                            <Image
                              src={getProductImage(item.product.images)}
                              alt={item.product.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                        </Link>

                        {/* Product Info */}
                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div>
                            <Link href={`/product/${item.product.id}`}>
                              <h3 className="line-clamp-2 text-sm font-semibold text-amber-900 hover:text-amber-700">
                                {item.product.name}
                              </h3>
                            </Link>
                            <p className="mt-0.5 text-xs text-amber-500">
                              {item.product.store.name}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-4">
                            {/* Quantity Controls */}
                            <div className="flex items-center gap-1">
                              <Button
                                variant="outline"
                                size="icon"
                                className="size-7 border-amber-200 text-amber-700 hover:bg-amber-50"
                                onClick={() =>
                                  updateQuantity(item, item.quantity - 1)
                                }
                                disabled={
                                  item.quantity <= 1 ||
                                  updatingId === item.id
                                }
                              >
                                <Minus className="size-3" />
                              </Button>
                              <span className="w-8 text-center text-sm font-semibold text-amber-900">
                                {item.quantity}
                              </span>
                              <Button
                                variant="outline"
                                size="icon"
                                className="size-7 border-amber-200 text-amber-700 hover:bg-amber-50"
                                onClick={() =>
                                  updateQuantity(item, item.quantity + 1)
                                }
                                disabled={
                                  item.quantity >= item.product.stock ||
                                  updatingId === item.id
                                }
                              >
                                <Plus className="size-3" />
                              </Button>
                            </div>

                            {/* Price & Remove */}
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-bold text-amber-900">
                                {formatPrice(
                                  item.product.price * item.quantity
                                )}
                              </span>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-7 text-red-400 hover:bg-red-50 hover:text-red-600"
                                onClick={() => removeItem(item.id)}
                                disabled={updatingId === item.id}
                              >
                                <Trash2 className="size-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Order Summary */}
        <motion.div variants={itemVariants}>
          <Card className="sticky top-6 border-amber-100 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-amber-900">
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-amber-600">
                    Subtotal ({cartItems.length} items)
                  </span>
                  <span className="font-medium text-amber-900">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-amber-600">Shipping</span>
                  <span className="font-medium text-amber-900">
                    {shippingFee === 0 ? (
                      <span className="text-green-600">FREE</span>
                    ) : (
                      formatPrice(shippingFee)
                    )}
                  </span>
                </div>
                {shippingFee > 0 && (
                  <p className="text-xs text-amber-500">
                    Free shipping on orders above ₹500
                  </p>
                )}
              </div>

              <Separator className="bg-amber-100" />

              <div className="flex items-center justify-between">
                <span className="text-base font-semibold text-amber-900">
                  Total
                </span>
                <span className="text-lg font-bold text-amber-900">
                  {formatPrice(total)}
                </span>
              </div>

              <Link href="/dashboard/checkout" className="block">
                <Button className="w-full gap-2 bg-amber-700 text-white hover:bg-amber-800">
                  Proceed to Checkout
                  <ArrowRight className="size-4" />
                </Button>
              </Link>

              <Link href="/products" className="block">
                <Button
                  variant="outline"
                  className="w-full border-amber-200 text-amber-700 hover:bg-amber-50"
                >
                  Continue Shopping
                </Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
