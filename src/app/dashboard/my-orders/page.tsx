"use client";

import React, { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Package,
  ChevronDown,
  ChevronUp,
  XCircle,
  Truck,
  MapPin,
  CreditCard,
  CheckCircle2,
  Circle,
  AlertCircle,
  Star,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/lib/auth-context";
import { formatPrice, getProductImage } from "@/lib/helpers";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface OrderProduct {
  id: string;
  name: string;
  slug: string;
  images: string[];
}

interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  total: number;
  product: OrderProduct;
}

interface OrderAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  trackingId?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  store: {
    id: string;
    name: string;
    slug: string;
    logo?: string;
  };
  items: OrderItem[];
  address: OrderAddress;
}

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-200",
  PROCESSING: "bg-indigo-100 text-indigo-800 border-indigo-200",
  SHIPPED: "bg-purple-100 text-purple-800 border-purple-200",
  DELIVERED: "bg-green-100 text-green-800 border-green-200",
  CANCELLED: "bg-red-100 text-red-800 border-red-200",
};

const statusSteps = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
];

const statusLabels: Record<string, string> = {
  PENDING: "Order Placed",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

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
};

const filterTabs = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "PROCESSING", label: "Processing" },
  { value: "SHIPPED", label: "Shipped" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELLED", label: "Cancelled" },
];

export default function MyOrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [activeTab, setActiveTab] = useState("ALL");

  // Review state
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [reviewProduct, setReviewProduct] = useState<OrderProduct | null>(null);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewedProductIds, setReviewedProductIds] = useState<Set<string>>(new Set());

  const fetchOrders = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/orders?userId=${user.id}&limit=100`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data.data || []);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Fetch user's existing reviews to know which products are already reviewed
  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const res = await fetch(`/api/reviews?userId=${user.id}`);
        if (res.ok) {
          const data = await res.json();
          const ids = new Set<string>(
            (data.data || []).map((r: { productId: string }) => r.productId)
          );
          setReviewedProductIds(ids);
        }
      } catch {
        // silently fail
      }
    })();
  }, [user]);

  const openReviewDialog = (product: OrderProduct) => {
    setReviewProduct(product);
    setReviewRating(0);
    setReviewComment("");
    setReviewDialogOpen(true);
  };

  const handleSubmitReview = async () => {
    if (!user || !reviewProduct || reviewRating === 0) {
      toast.error("Please select a star rating.");
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          productId: reviewProduct.id,
          rating: reviewRating,
          comment: reviewComment.trim() || null,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast.success("Review submitted! Thank you.");
        setReviewedProductIds((prev) => new Set(prev).add(reviewProduct.id));
        setReviewDialogOpen(false);
      } else if (res.status === 409) {
        toast.error("You have already reviewed this product.");
        setReviewedProductIds((prev) => new Set(prev).add(reviewProduct.id));
        setReviewDialogOpen(false);
      } else {
        toast.error(data.error || "Failed to submit review.");
      }
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!cancellingOrderId) return;
    setCancelling(true);
    try {
      const res = await fetch(`/api/orders/${cancellingOrderId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === cancellingOrderId ? { ...o, status: "CANCELLED" } : o
          )
        );
        toast.success("Order cancelled successfully");
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to cancel order");
      }
    } catch {
      toast.error("Failed to cancel order");
    } finally {
      setCancelling(false);
      setCancelDialogOpen(false);
      setCancellingOrderId(null);
    }
  };

  const filteredOrders =
    activeTab === "ALL"
      ? orders
      : orders.filter((o) => o.status === activeTab);

  const toggleExpand = (orderId: string) => {
    setExpandedOrderId((prev) => (prev === orderId ? null : orderId));
  };

  const getTimelineStep = (orderStatus: string) => {
    if (orderStatus === "CANCELLED") return -1;
    return statusSteps.indexOf(orderStatus);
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
      <motion.h1
        variants={itemVariants}
        className="text-2xl font-bold text-amber-900 md:text-3xl"
      >
        My Orders
      </motion.h1>

      {/* Filter Tabs */}
      <motion.div variants={itemVariants}>
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="w-full"
        >
          <TabsList className="w-full flex-wrap justify-start gap-1 bg-amber-50 p-1">
            {filterTabs.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="text-xs data-[state=active]:bg-amber-700 data-[state=active]:text-white sm:text-sm"
              >
                {tab.label}
                {tab.value === "ALL" && (
                  <span className="ml-1 text-xs opacity-70">
                    ({orders.length})
                  </span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={activeTab} className="mt-4">
            {filteredOrders.length === 0 ? (
              <EmptyState
                icon={Package}
                title="No orders found"
                description={
                  activeTab === "ALL"
                    ? "You haven't placed any orders yet. Start shopping now!"
                    : `No ${activeTab.toLowerCase()} orders found.`
                }
                actionLabel={activeTab === "ALL" ? "Browse Products" : undefined}
                actionHref={activeTab === "ALL" ? "/products" : undefined}
              />
            ) : (
              <div className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {filteredOrders.map((order) => {
                    const isExpanded = expandedOrderId === order.id;
                    const canCancel = ["PENDING", "CONFIRMED"].includes(
                      order.status
                    );
                    const step = getTimelineStep(order.status);

                    return (
                      <motion.div
                        key={order.id}
                        variants={itemVariants}
                        layout
                      >
                        <Card className="border-amber-100 shadow-sm transition-shadow hover:shadow-md">
                          {/* Order Header */}
                          <CardHeader
                            className="cursor-pointer pb-3"
                            onClick={() => toggleExpand(order.id)}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <CardTitle className="text-sm font-semibold text-amber-900 sm:text-base">
                                    {order.orderNumber}
                                  </CardTitle>
                                  <Badge
                                    variant="outline"
                                    className={
                                      statusColors[order.status] ||
                                      "bg-gray-100 text-gray-800"
                                    }
                                  >
                                    {order.status}
                                  </Badge>
                                </div>
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-amber-500">
                                  <span>
                                    {new Date(
                                      order.createdAt
                                    ).toLocaleDateString("en-IN", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </span>
                                  <span>•</span>
                                  <span>{order.store?.name}</span>
                                  <span>•</span>
                                  <span>
                                    {order.items.length}{" "}
                                    {order.items.length === 1
                                      ? "item"
                                      : "items"}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="text-base font-bold text-amber-900">
                                  {formatPrice(order.total)}
                                </span>
                                {isExpanded ? (
                                  <ChevronUp className="size-5 text-amber-500" />
                                ) : (
                                  <ChevronDown className="size-5 text-amber-500" />
                                )}
                              </div>
                            </div>

                            {/* Items Preview */}
                            {!isExpanded && (
                              <div className="mt-2 flex items-center gap-2">
                                {order.items.slice(0, 3).map((item) => (
                                  <div
                                    key={item.id}
                                    className="relative size-10 overflow-hidden rounded bg-amber-50"
                                  >
                                    <Image
                                      src={getProductImage(item.product.images)}
                                      alt={item.product.name}
                                      fill
                                      className="object-cover"
                                    />
                                  </div>
                                ))}
                                {order.items.length > 3 && (
                                  <span className="text-xs text-amber-500">
                                    +{order.items.length - 3} more
                                  </span>
                                )}
                              </div>
                            )}
                          </CardHeader>

                          {/* Expanded Content */}
                          <AnimatePresence>
                            {isExpanded && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                className="overflow-hidden"
                              >
                                <CardContent className="space-y-6 pt-0">
                                  <Separator className="bg-amber-100" />

                                  {/* Status Timeline */}
                                  {order.status !== "CANCELLED" ? (
                                    <div className="space-y-2">
                                      <h4 className="text-sm font-semibold text-amber-900">
                                        Order Progress
                                      </h4>
                                      <div className="flex items-center justify-between">
                                        {statusSteps.map(
                                          (statusStep, index) => {
                                            const isCompleted = index <= step;
                                            const isCurrent = index === step;
                                            return (
                                              <React.Fragment key={statusStep}>
                                                <div className="flex flex-col items-center gap-1">
                                                  <div
                                                    className={`flex size-8 items-center justify-center rounded-full transition-colors ${
                                                      isCompleted
                                                        ? "bg-amber-700 text-white"
                                                        : "bg-amber-100 text-amber-400"
                                                    } ${isCurrent ? "ring-2 ring-amber-300 ring-offset-2" : ""}`}
                                                  >
                                                    {isCompleted ? (
                                                      <CheckCircle2 className="size-4" />
                                                    ) : (
                                                      <Circle className="size-4" />
                                                    )}
                                                  </div>
                                                  <span
                                                    className={`text-[10px] sm:text-xs ${
                                                      isCompleted
                                                        ? "font-medium text-amber-900"
                                                        : "text-amber-400"
                                                    }`}
                                                  >
                                                    {statusLabels[statusStep]}
                                                  </span>
                                                </div>
                                                {index <
                                                  statusSteps.length - 1 && (
                                                  <div
                                                    className={`hidden h-0.5 flex-1 sm:block ${
                                                      index < step
                                                        ? "bg-amber-700"
                                                        : "bg-amber-200"
                                                    }`}
                                                  />
                                                )}
                                              </React.Fragment>
                                            );
                                          }
                                        )}
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3">
                                      <AlertCircle className="size-5 text-red-500" />
                                      <p className="text-sm text-red-700">
                                        This order has been cancelled.
                                      </p>
                                    </div>
                                  )}

                                  {/* Order Items */}
                                  <div className="space-y-2">
                                    <h4 className="text-sm font-semibold text-amber-900">
                                      Items
                                    </h4>
                                    {order.items.map((item) => (
                                      <div
                                        key={item.id}
                                        className="flex items-center gap-3 rounded-lg bg-amber-50/50 p-2"
                                      >
                                        <div className="relative size-14 shrink-0 overflow-hidden rounded bg-white">
                                          <Image
                                            src={getProductImage(item.product.images)}
                                            alt={item.product.name}
                                            fill
                                            className="object-cover"
                                          />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                          <p className="truncate text-sm font-medium text-amber-900">
                                            {item.product.name}
                                          </p>
                                          <p className="text-xs text-amber-500">
                                            Qty: {item.quantity} ×{" "}
                                            {formatPrice(item.price)}
                                          </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          {order.status === "DELIVERED" && (
                                            reviewedProductIds.has(item.product.id) ? (
                                              <span className="flex items-center gap-1 text-xs text-green-600">
                                                <CheckCircle2 className="size-3" />
                                                Reviewed
                                              </span>
                                            ) : (
                                              <Button
                                                size="sm"
                                                variant="outline"
                                                className="gap-1 border-amber-300 text-amber-700 hover:bg-amber-50"
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  openReviewDialog(item.product);
                                                }}
                                              >
                                                <Star className="size-3" />
                                                Rate
                                              </Button>
                                            )
                                          )}
                                          <span className="text-sm font-semibold text-amber-900">
                                            {formatPrice(item.total)}
                                          </span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>

                                  {/* Address & Payment */}
                                  <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-2">
                                      <div className="flex items-center gap-2">
                                        <MapPin className="size-4 text-amber-600" />
                                        <h4 className="text-sm font-semibold text-amber-900">
                                          Shipping Address
                                        </h4>
                                      </div>
                                      <div className="rounded-lg border border-amber-100 p-3">
                                        <p className="text-sm font-medium text-amber-900">
                                          {order.address.fullName}
                                        </p>
                                        <p className="mt-1 text-xs text-amber-600">
                                          {order.address.street},{" "}
                                          {order.address.city},{" "}
                                          {order.address.state}{" "}
                                          {order.address.pincode}
                                        </p>
                                        <p className="mt-0.5 text-xs text-amber-500">
                                          {order.address.phone}
                                        </p>
                                      </div>
                                    </div>

                                    <div className="space-y-2">
                                      <div className="flex items-center gap-2">
                                        <CreditCard className="size-4 text-amber-600" />
                                        <h4 className="text-sm font-semibold text-amber-900">
                                          Payment Info
                                        </h4>
                                      </div>
                                      <div className="rounded-lg border border-amber-100 p-3">
                                        <p className="text-sm text-amber-900">
                                          <span className="font-medium">
                                            Method:
                                          </span>{" "}
                                          {order.paymentMethod}
                                        </p>
                                        <p className="mt-1 text-sm text-amber-900">
                                          <span className="font-medium">
                                            Status:
                                          </span>{" "}
                                          <span className="capitalize">
                                            {order.paymentStatus}
                                          </span>
                                        </p>
                                        <p className="mt-1 text-sm text-amber-900">
                                          <span className="font-medium">
                                            Total:
                                          </span>{" "}
                                          {formatPrice(order.total)}
                                        </p>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Tracking ID */}
                                  {order.trackingId && (
                                    <div className="flex items-center gap-2 rounded-lg bg-purple-50 p-3">
                                      <Truck className="size-4 text-purple-600" />
                                      <div>
                                        <p className="text-xs font-medium text-purple-700">
                                          Tracking ID
                                        </p>
                                        <p className="text-sm font-semibold text-purple-900">
                                          {order.trackingId}
                                        </p>
                                      </div>
                                    </div>
                                  )}

                                  {/* Cancel Button */}
                                  {canCancel && (
                                    <div className="flex justify-end">
                                      <Button
                                        variant="outline"
                                        className="gap-2 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setCancellingOrderId(order.id);
                                          setCancelDialogOpen(true);
                                        }}
                                      >
                                        <XCircle className="size-4" />
                                        Cancel Order
                                      </Button>
                                    </div>
                                  )}
                                </CardContent>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </Card>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* Review Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-amber-900">
              Rate Product
            </DialogTitle>
            <DialogDescription className="text-amber-600">
              {reviewProduct
                ? `How was your experience with "${reviewProduct.name}"?`
                : "Rate this product"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="flex flex-col items-center gap-2">
              <p className="text-sm font-medium text-amber-800">Your Rating</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`size-8 ${
                        star <= reviewRating
                          ? "fill-amber-400 text-amber-400"
                          : "text-amber-200"
                      }`}
                    />
                  </button>
                ))}
              </div>
              {reviewRating > 0 && (
                <p className="text-xs text-amber-500">
                  {["Poor", "Fair", "Good", "Very Good", "Excellent"][reviewRating - 1]}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <label
                htmlFor="review-comment"
                className="text-sm font-medium text-amber-800"
              >
                Comment (optional)
              </label>
              <Textarea
                id="review-comment"
                placeholder="Share your thoughts about this product..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="border-amber-200 focus:ring-amber-500"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setReviewDialogOpen(false)}
              className="border-amber-200 text-amber-700"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmitReview}
              disabled={submittingReview || reviewRating === 0}
              className="gap-2 bg-amber-700 text-white hover:bg-amber-800"
            >
              {submittingReview ? (
                <>
                  <LoadingSpinner size="sm" label="" />
                  Submitting...
                </>
              ) : (
                <>
                  <Star className="size-4" />
                  Submit Review
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-amber-900">
              Cancel Order
            </DialogTitle>
            <DialogDescription className="text-amber-600">
              Are you sure you want to cancel this order? This action cannot be
              undone and your items will be restocked.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setCancelDialogOpen(false)}
              className="border-amber-200 text-amber-700"
            >
              Keep Order
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancelOrder}
              disabled={cancelling}
              className="gap-2"
            >
              {cancelling ? (
                <>
                  <LoadingSpinner size="sm" label="" />
                  Cancelling...
                </>
              ) : (
                <>
                  <XCircle className="size-4" />
                  Cancel Order
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
