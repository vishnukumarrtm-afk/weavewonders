"use client";

import React, { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  Pencil,
  Trash2,
  Calendar,
  Check,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/lib/auth-context";
import { getProductImage } from "@/lib/helpers";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import RatingStars from "@/components/shared/RatingStars";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ReviewProduct {
  id: string;
  name: string;
  slug: string;
  images: string[];
}

interface Review {
  id: string;
  userId: string;
  productId: string;
  rating: number;
  comment: string | null;
  reply: string | null;
  createdAt: string;
  updatedAt: string;
  product: ReviewProduct;
  user: {
    id: string;
    name: string;
    avatar: string | null;
  };
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
};

export default function ReviewsPage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [editRating, setEditRating] = useState(0);
  const [editComment, setEditComment] = useState("");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchReviews = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/reviews?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setReviews(data.data || []);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
      toast.error("Failed to load reviews");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const openEditDialog = (review: Review) => {
    setEditingReview(review);
    setEditRating(review.rating);
    setEditComment(review.comment || "");
    setEditDialogOpen(true);
  };

  const handleEditSave = async () => {
    if (!editingReview || editRating === 0) {
      toast.error("Please select a rating");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingReview.id,
          rating: editRating,
          comment: editComment.trim() || null,
        }),
      });
      if (res.ok) {
        await res.json();
        setReviews((prev) =>
          prev.map((r) =>
            r.id === editingReview.id
              ? {
                  ...r,
                  rating: editRating,
                  comment: editComment.trim() || null,
                  updatedAt: new Date().toISOString(),
                }
              : r
          )
        );
        toast.success("Review updated");
        setEditDialogOpen(false);
      } else {
        toast.error("Failed to update review");
      }
    } catch {
      toast.error("Failed to update review");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingReviewId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/reviews?id=${deletingReviewId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setReviews((prev) => prev.filter((r) => r.id !== deletingReviewId));
        toast.success("Review deleted");
      } else {
        toast.error("Failed to delete review");
      }
    } catch {
      toast.error("Failed to delete review");
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
      setDeletingReviewId(null);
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
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold text-amber-900 md:text-3xl">
          My Reviews
        </h1>
        <p className="mt-1 text-sm text-amber-500">
          {reviews.length} {reviews.length === 1 ? "review" : "reviews"} written
        </p>
      </motion.div>

      {reviews.length === 0 ? (
        <motion.div variants={itemVariants}>
          <EmptyState
            icon={Star}
            title="No reviews yet"
            description="You haven't reviewed any products yet. After purchasing a product, you can leave a review to help other shoppers!"
            actionLabel="Browse Products"
            actionHref="/products"
          />
        </motion.div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {reviews.map((review) => (
              <motion.div
                key={review.id}
                variants={itemVariants}
                exit="exit"
                layout
              >
                <Card className="border-amber-100 shadow-sm transition-shadow hover:shadow-md">
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex gap-4">
                      {/* Product Image */}
                      <Link
                        href={`/product/${review.product.id}`}
                        className="shrink-0"
                      >
                        <div className="relative size-16 overflow-hidden rounded-lg bg-amber-50 sm:size-20">
                          <Image
                            src={getProductImage(review.product.images)}
                            alt={review.product.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                      </Link>

                      {/* Review Content */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link href={`/product/${review.product.id}`}>
                              <h3 className="line-clamp-1 text-sm font-semibold text-amber-900 hover:text-amber-700 sm:text-base">
                                {review.product.name}
                              </h3>
                            </Link>
                            <div className="mt-1 flex items-center gap-2">
                              <RatingStars
                                rating={review.rating}
                                size="sm"
                              />
                              <span className="text-xs font-medium text-amber-700">
                                {review.rating}/5
                              </span>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex shrink-0 items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8 text-amber-500 hover:bg-amber-50 hover:text-amber-700"
                              onClick={() => openEditDialog(review)}
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8 text-red-400 hover:bg-red-50 hover:text-red-600"
                              onClick={() => {
                                setDeletingReviewId(review.id);
                                setDeleteDialogOpen(true);
                              }}
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </div>

                        {/* Comment */}
                        {review.comment && (
                          <p className="mt-2 text-sm text-amber-700">
                            {review.comment}
                          </p>
                        )}

                        {/* Seller Reply */}
                        {review.reply && (
                          <div className="mt-3 rounded-lg bg-amber-50/50 p-3">
                            <p className="text-xs font-semibold text-amber-700">
                              Seller Reply:
                            </p>
                            <p className="mt-1 text-xs text-amber-600">
                              {review.reply}
                            </p>
                          </div>
                        )}

                        {/* Date */}
                        <div className="mt-2 flex items-center gap-1">
                          <Calendar className="size-3 text-amber-400" />
                          <span className="text-xs text-amber-400">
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
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Edit Review Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-amber-900">Edit Review</DialogTitle>
            <DialogDescription className="text-amber-600">
              Update your rating and review for{" "}
              <strong>{editingReview?.product.name}</strong>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <p className="text-sm font-medium text-amber-700">Rating</p>
              <RatingStars
                rating={editRating}
                size="lg"
                interactive
                onRatingChange={setEditRating}
              />
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium text-amber-700">
                Comment (optional)
              </p>
              <Textarea
                value={editComment}
                onChange={(e) => setEditComment(e.target.value)}
                placeholder="Write your review..."
                rows={4}
                className="border-amber-200 focus-visible:ring-amber-500"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setEditDialogOpen(false)}
              className="border-amber-200 text-amber-700"
            >
              Cancel
            </Button>
            <Button
              onClick={handleEditSave}
              disabled={saving}
              className="gap-2 bg-amber-700 text-white hover:bg-amber-800"
            >
              {saving ? (
                <>
                  <LoadingSpinner size="sm" label="" />
                  Saving...
                </>
              ) : (
                <>
                  <Check className="size-4" />
                  Save Changes
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-amber-900">Delete Review</DialogTitle>
            <DialogDescription className="text-amber-600">
              Are you sure you want to delete this review? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              className="border-amber-200 text-amber-700"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
              className="gap-2"
            >
              {deleting ? (
                <>
                  <LoadingSpinner size="sm" label="" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="size-4" />
                  Delete Review
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
