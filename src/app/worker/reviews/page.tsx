"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  Star,
  MessageSquare,
  Search,
  Send,
  Package,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import RatingStars from "@/components/shared/RatingStars";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getInitials } from "@/lib/helpers";

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  reply: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string;
    avatar: string | null;
  };
  product: {
    id: string;
    name: string;
    images: string[];
  };
}

interface ReviewProduct {
  id: string;
  name: string;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function WorkerReviewsPage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [products, setProducts] = useState<ReviewProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterProduct, setFilterProduct] = useState("all");
  const [filterRating, setFilterRating] = useState("all");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);


  const fetchReviews = useCallback(async () => {
    if (!user) return;
    try {
      const meRes = await fetch(`/api/auth/me?uid=${user.firebaseUid}`);
      if (!meRes.ok) return;
      const meData = await meRes.json();
      const store = meData.data?.worker?.store;
      if (!store) {
        setLoading(false);
        return;
      }

      // Fetch all products for this store, then reviews for each
      const productsRes = await fetch(`/api/products?storeId=${store.id}`);
      if (!productsRes.ok) {
        setLoading(false);
        return;
      }
      const productsData = await productsRes.json();
      const storeProducts: ReviewProduct[] = (
        productsData.products || productsData || []
      ).map((p: { id: string; name: string }) => ({
        id: p.id,
        name: p.name,
      }));
      setProducts(storeProducts);

      // Fetch reviews for all products
      const allReviews: Review[] = [];
      for (const product of storeProducts) {
        try {
          const reviewsRes = await fetch(
            `/api/reviews?productId=${product.id}`
          );
          if (reviewsRes.ok) {
            const reviewsData = await reviewsRes.json();
            const productReviews = (
              reviewsData.reviews || reviewsData || []
            ).map((r: Review) => ({
              ...r,
              product: {
                id: product.id,
                name: product.name,
                images: r.product?.images || [],
              },
            }));
            allReviews.push(...productReviews);
          }
        } catch {
          // Skip failed review fetches
        }
      }

      // Sort by date descending
      allReviews.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setReviews(allReviews);
    } catch (error) {
      console.error("Failed to fetch reviews:", error);
      toast.error("Failed to load reviews");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleSendReply = async (reviewId: string) => {
    if (!replyText.trim()) {
      toast.error("Please enter a reply");
      return;
    }
    setSendingReply(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewId, reply: replyText.trim() }),
      });
      if (res.ok) {
        toast.success("Reply sent successfully!");
        setReplyingTo(null);
        setReplyText("");
        await fetchReviews();
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to send reply");
      }
    } catch {
      toast.error("Failed to send reply");
    } finally {
      setSendingReply(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const filteredReviews = reviews.filter((review) => {
    const matchesSearch =
      review.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (review.comment || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesProduct =
      filterProduct === "all" || review.product.id === filterProduct;
    const matchesRating =
      filterRating === "all" || review.rating === parseInt(filterRating);
    return matchesSearch && matchesProduct && matchesRating;
  });

  // Stats
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;
  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
    percent:
      reviews.length > 0
        ? (reviews.filter((r) => r.rating === star).length / reviews.length) *
          100
        : 0,
  }));

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold text-amber-900">Reviews</h1>
        <p className="text-amber-600">
          Manage customer reviews for your products ({reviews.length} total)
        </p>
      </motion.div>

      {/* Rating Overview */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardContent className="p-5">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="text-center shrink-0">
                <p className="text-4xl font-bold text-amber-900">
                  {avgRating.toFixed(1)}
                </p>
                <RatingStars rating={avgRating} size="md" className="mt-1 justify-center" />
                <p className="mt-1 text-xs text-amber-500">
                  {reviews.length} review{reviews.length !== 1 ? "s" : ""}
                </p>
              </div>
              <div className="flex-1 space-y-1.5">
                {ratingCounts.map(({ star, count, percent }) => (
                  <div key={star} className="flex items-center gap-2">
                    <span className="w-4 text-xs font-medium text-amber-700">
                      {star}
                    </span>
                    <Star className="size-3 text-yellow-500" />
                    <div className="flex-1 h-2 rounded-full bg-amber-100 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percent}%` }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="h-full rounded-full bg-amber-500"
                      />
                    </div>
                    <span className="w-8 text-xs text-amber-500 text-right">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Filters */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardContent className="p-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-amber-400" />
                <Input
                  placeholder="Search reviews..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                />
              </div>
              <Select value={filterProduct} onValueChange={setFilterProduct}>
                <SelectTrigger className="w-48 border-amber-200">
                  <SelectValue placeholder="All Products" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Products</SelectItem>
                  {products.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filterRating} onValueChange={setFilterRating}>
                <SelectTrigger className="w-36 border-amber-200">
                  <SelectValue placeholder="All Ratings" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Ratings</SelectItem>
                  {[5, 4, 3, 2, 1].map((r) => (
                    <SelectItem key={r} value={r.toString()}>
                      {r} Star{r !== 1 ? "s" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Reviews List */}
      <motion.div variants={itemVariants}>
        {filteredReviews.length === 0 ? (
          <EmptyState
            icon={Star}
            title="No Reviews Found"
            description={
              searchQuery || filterProduct !== "all" || filterRating !== "all"
                ? "No reviews match your filters. Try adjusting your search criteria."
                : "No reviews received yet. Reviews will appear here when customers rate your products."
            }
          />
        ) : (
          <div className="space-y-3">
            {filteredReviews.map((review) => (
              <Card
                key={review.id}
                className="border-amber-100 shadow-sm overflow-hidden"
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Avatar className="shrink-0">
                      <AvatarFallback className="bg-amber-100 text-amber-800 text-xs font-medium">
                        {getInitials(review.user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-amber-900">
                            {review.user.name}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <RatingStars
                              rating={review.rating}
                              size="sm"
                            />
                            <span className="text-xs text-amber-500">
                              {new Date(review.createdAt).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                }
                              )}
                            </span>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className="bg-amber-50 text-amber-700 border-amber-200 shrink-0 text-xs"
                        >
                          <Package className="mr-1 size-3" />
                          {review.product.name.length > 20
                            ? review.product.name.slice(0, 20) + "..."
                            : review.product.name}
                        </Badge>
                      </div>

                      {review.comment && (
                        <p className="mt-2 text-sm text-amber-700 leading-relaxed">
                          {review.comment}
                        </p>
                      )}

                      {/* Existing Reply */}
                      {review.reply && (
                        <div className="mt-3 rounded-lg bg-amber-50 border border-amber-100 p-3">
                          <p className="text-xs font-semibold text-amber-700 mb-1">
                            Your Reply:
                          </p>
                          <p className="text-sm text-amber-600">
                            {review.reply}
                          </p>
                        </div>
                      )}

                      {/* Reply Section */}
                      {replyingTo === review.id ? (
                        <div className="mt-3 space-y-2">
                          <Textarea
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Write your reply..."
                            rows={3}
                            className="border-amber-200 focus:border-amber-400 focus:ring-amber-400 text-sm"
                          />
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setReplyingTo(null);
                                setReplyText("");
                              }}
                              className="text-amber-600"
                            >
                              <X className="mr-1 size-3" />
                              Cancel
                            </Button>
                            <Button
                              size="sm"
                              disabled={sendingReply}
                              onClick={() => handleSendReply(review.id)}
                              className="bg-amber-700 text-white hover:bg-amber-800"
                            >
                              {sendingReply ? (
                                <LoadingSpinner
                                  size="sm"
                                  label=""
                                  className="mr-1"
                                />
                              ) : (
                                <Send className="mr-1 size-3" />
                              )}
                              Send Reply
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setReplyingTo(review.id);
                            setReplyText(review.reply || "");
                          }}
                          className="mt-2 text-amber-600 hover:text-amber-800 hover:bg-amber-50 gap-1 text-xs h-7 px-2"
                        >
                          <MessageSquare className="size-3" />
                          {review.reply ? "Edit Reply" : "Reply"}
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
