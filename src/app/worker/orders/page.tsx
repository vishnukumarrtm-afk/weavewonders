"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import {
  ClipboardList,
  Search,
  ChevronDown,
  ChevronUp,
  Package,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  User,
  Calendar,
  Store,
  Hash,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { formatPrice, getProductImage } from "@/lib/helpers";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  total: number;
  product: {
    id: string;
    name: string;
    slug: string;
    images: string[];
  };
}

interface OrderAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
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
  trackingId: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
  };
  address: OrderAddress;
  items: OrderItem[];
}

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-200",
  PROCESSING: "bg-purple-100 text-purple-800 border-purple-200",
  SHIPPED: "bg-indigo-100 text-indigo-800 border-indigo-200",
  DELIVERED: "bg-green-100 text-green-800 border-green-200",
  CANCELLED: "bg-red-100 text-red-800 border-red-200",
};

const statusIcons: Record<string, React.ElementType> = {
  PENDING: Clock,
  CONFIRMED: CheckCircle,
  PROCESSING: Package,
  SHIPPED: Truck,
  DELIVERED: CheckCircle,
  CANCELLED: XCircle,
};

const statusFlow = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

const nextStatusMap: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

const allTabs = [
  "All",
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function WorkerOrdersPage() {
  const { user } = useAuth();
  const [, setStoreId] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);
  const [trackingInput, setTrackingInput] = useState("");
  const [trackingDialogOpen, setTrackingDialogOpen] = useState(false);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const [noStore, setNoStore] = useState(false);

  const fetchOrders = useCallback(async () => {
    if (!user) return;
    try {
      const meRes = await fetch(`/api/auth/me?uid=${user.firebaseUid}`);
      if (!meRes.ok) return;
      const meData = await meRes.json();
      const store = meData.data?.worker?.store;
      if (!store) {
        setNoStore(true);
        setLoading(false);
        return;
      }
      setStoreId(store.id);

      const res = await fetch(`/api/worker/orders?storeId=${store.id}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || data || []);
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    setUpdatingOrder(orderId);
    try {
      const res = await fetch(`/api/worker/orders`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: newStatus }),
      });
      if (res.ok) {
        toast.success(`Order status updated to ${newStatus}`);
        await fetchOrders();
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to update order status");
      }
    } catch {
      toast.error("Failed to update order status");
    } finally {
      setUpdatingOrder(null);
    }
  };

  const handleAddTracking = async () => {
    if (!trackingOrderId || !trackingInput.trim()) {
      toast.error("Please enter a tracking ID");
      return;
    }
    try {
      const res = await fetch(`/api/worker/orders`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: trackingOrderId,
          trackingId: trackingInput.trim(),
        }),
      });
      if (res.ok) {
        toast.success("Tracking ID added");
        setTrackingDialogOpen(false);
        setTrackingInput("");
        setTrackingOrderId(null);
        await fetchOrders();
      } else {
        toast.error("Failed to add tracking ID");
      }
    } catch {
      toast.error("Failed to add tracking ID");
    }
  };

  const toggleExpand = (orderId: string) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (noStore) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-amber-900">Orders</h1>
        <EmptyState
          icon={Store}
          title="Create Your Store First"
          description="You need to set up your store before you can manage orders."
          actionLabel="Go to Store Setup"
          actionHref="/worker/store"
        />
      </div>
    );
  }

  const filteredOrders = orders.filter((order) => {
    const matchesTab =
      activeTab === "All" || order.status === activeTab;
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.user.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold text-amber-900">Orders</h1>
        <p className="text-amber-600">
          Manage customer orders ({orders.length} total)
        </p>
      </motion.div>

      {/* Tabs & Search */}
      <motion.div variants={itemVariants} className="space-y-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-amber-100/50 flex-wrap h-auto gap-1 p-1">
            {allTabs.map((tab) => (
              <TabsTrigger
                key={tab}
                value={tab}
                className="data-[state=active]:bg-amber-700 data-[state=active]:text-white text-amber-700 text-xs sm:text-sm"
              >
                {tab === "All" ? "All" : tab.charAt(0) + tab.slice(1).toLowerCase()}
                {tab !== "All" && (
                  <span className="ml-1 text-xs">
                    ({orders.filter((o) => o.status === tab).length})
                  </span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-amber-400" />
          <Input
            placeholder="Search by order # or customer name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
          />
        </div>
      </motion.div>

      {/* Orders List */}
      <motion.div variants={itemVariants}>
        {filteredOrders.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No Orders Found"
            description={
              searchQuery || activeTab !== "All"
                ? "No orders match your filters. Try adjusting your search."
                : "You haven't received any orders yet."
            }
          />
        ) : (
          <div className="space-y-3">
            {filteredOrders.map((order) => {
              const isExpanded = expandedOrder === order.id;
              const nextStatuses = nextStatusMap[order.status] || [];
              const StatusIcon = statusIcons[order.status] || Clock;

              return (
                <Card
                  key={order.id}
                  className="border-amber-100 shadow-sm overflow-hidden"
                >
                  {/* Order Row */}
                  <div
                    className="flex cursor-pointer items-center gap-4 p-4 hover:bg-amber-50/50 transition-colors"
                    onClick={() => toggleExpand(order.id)}
                  >
                    <div className="hidden sm:flex size-10 items-center justify-center rounded-full bg-amber-100">
                      <StatusIcon className="size-5 text-amber-700" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-amber-900">
                          {order.orderNumber}
                        </span>
                        <Badge
                          variant="outline"
                          className={statusColors[order.status]}
                        >
                          {order.status}
                        </Badge>
                      </div>
                      <div className="mt-1 flex items-center gap-3 text-sm text-amber-600 flex-wrap">
                        <span className="flex items-center gap-1">
                          <User className="size-3" />
                          {order.user.name}
                        </span>
                        <span className="flex items-center gap-1">
                          <Package className="size-3" />
                          {order.items.length} item
                          {order.items.length !== 1 ? "s" : ""}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="size-3" />
                          {new Date(order.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-semibold text-amber-900">
                        {formatPrice(order.total)}
                      </p>
                      {order.trackingId && (
                        <p className="text-xs text-amber-500 mt-0.5">
                          #{order.trackingId}
                        </p>
                      )}
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="size-5 text-amber-400 shrink-0" />
                    ) : (
                      <ChevronDown className="size-5 text-amber-400 shrink-0" />
                    )}
                  </div>

                  {/* Expanded Details */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-amber-100 p-4 space-y-5 bg-amber-50/30">
                          {/* Status Timeline */}
                          <div>
                            <h4 className="text-sm font-semibold text-amber-800 mb-3">
                              Order Timeline
                            </h4>
                            <div className="flex items-center gap-1 overflow-x-auto pb-2">
                              {statusFlow.map((status, index) => {
                                const StatusStepIcon = statusIcons[status] || Clock;
                                const currentIndex = statusFlow.indexOf(order.status);
                                const isCompleted = index <= currentIndex;
                                const isCurrent = status === order.status;
                                const isCancelled = order.status === "CANCELLED";

                                return (
                                  <React.Fragment key={status}>
                                    <div className="flex flex-col items-center gap-1 shrink-0">
                                      <div
                                        className={`flex size-8 items-center justify-center rounded-full ${
                                          isCancelled
                                            ? "bg-gray-100"
                                            : isCompleted
                                            ? "bg-amber-700"
                                            : "bg-amber-100"
                                        }`}
                                      >
                                        <StatusStepIcon
                                          className={`size-4 ${
                                            isCancelled
                                              ? "text-gray-400"
                                              : isCompleted
                                              ? "text-white"
                                              : "text-amber-400"
                                          }`}
                                        />
                                      </div>
                                      <span
                                        className={`text-[10px] text-center whitespace-nowrap ${
                                          isCurrent
                                            ? "font-semibold text-amber-900"
                                            : "text-amber-500"
                                        }`}
                                      >
                                        {status.charAt(0) + status.slice(1).toLowerCase()}
                                      </span>
                                    </div>
                                    {index < statusFlow.length - 1 && (
                                      <div
                                        className={`h-0.5 flex-1 min-w-6 ${
                                          index < currentIndex && !isCancelled
                                            ? "bg-amber-700"
                                            : "bg-amber-200"
                                        }`}
                                      />
                                    )}
                                  </React.Fragment>
                                );
                              })}
                            </div>
                            {order.status === "CANCELLED" && (
                              <Badge variant="outline" className="mt-2 bg-red-50 text-red-700 border-red-200">
                                <XCircle className="mr-1 size-3" />
                                Order Cancelled
                              </Badge>
                            )}
                          </div>

                          <Separator className="bg-amber-100" />

                          {/* Order Items */}
                          <div>
                            <h4 className="text-sm font-semibold text-amber-800 mb-3">
                              Order Items
                            </h4>
                            <div className="space-y-2">
                              {order.items.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex items-center gap-3 rounded-lg border border-amber-100 bg-white p-3"
                                >
                                  <div className="size-12 rounded-lg overflow-hidden border border-amber-100 bg-amber-50 shrink-0">
                                    <img
                                      src={getProductImage(item.product.images)}
                                      alt={item.product.name}
                                      className="size-full object-cover"
                                    />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="text-sm font-medium text-amber-900 line-clamp-1">
                                      {item.product.name}
                                    </p>
                                    <p className="text-xs text-amber-500">
                                      Qty: {item.quantity} &times;{" "}
                                      {formatPrice(item.price)}
                                    </p>
                                  </div>
                                  <p className="text-sm font-semibold text-amber-900 shrink-0">
                                    {formatPrice(item.total)}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="grid gap-4 sm:grid-cols-2">
                            {/* Customer Info */}
                            <div>
                              <h4 className="text-sm font-semibold text-amber-800 mb-2">
                                Customer
                              </h4>
                              <div className="rounded-lg border border-amber-100 bg-white p-3 space-y-1.5">
                                <p className="text-sm font-medium text-amber-900">
                                  {order.user.name}
                                </p>
                                <p className="text-xs text-amber-600">
                                  {order.user.email}
                                </p>
                                {order.user.phone && (
                                  <p className="text-xs text-amber-600">
                                    {order.user.phone}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Shipping Address */}
                            <div>
                              <h4 className="text-sm font-semibold text-amber-800 mb-2">
                                Shipping Address
                              </h4>
                              <div className="rounded-lg border border-amber-100 bg-white p-3 space-y-1.5">
                                <p className="text-sm font-medium text-amber-900">
                                  {order.address.fullName}
                                </p>
                                <p className="text-xs text-amber-600">
                                  {order.address.street}
                                </p>
                                <p className="text-xs text-amber-600">
                                  {order.address.city}, {order.address.state}{" "}
                                  {order.address.pincode}
                                </p>
                                <p className="text-xs text-amber-600">
                                  {order.address.phone}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Order Summary */}
                          <div className="rounded-lg border border-amber-100 bg-white p-3">
                            <div className="space-y-1 text-sm">
                              <div className="flex justify-between text-amber-600">
                                <span>Subtotal</span>
                                <span>{formatPrice(order.subtotal)}</span>
                              </div>
                              <div className="flex justify-between text-amber-600">
                                <span>Shipping</span>
                                <span>{formatPrice(order.shipping)}</span>
                              </div>
                              <Separator className="bg-amber-100 my-1" />
                              <div className="flex justify-between font-semibold text-amber-900">
                                <span>Total</span>
                                <span>{formatPrice(order.total)}</span>
                              </div>
                              <div className="flex justify-between text-xs text-amber-500 pt-1">
                                <span>Payment: {order.paymentMethod}</span>
                                <span className="capitalize">
                                  {order.paymentStatus}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Actions */}
                          {nextStatuses.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2">
                              {nextStatuses.map((status) => (
                                <Button
                                  key={status}
                                  size="sm"
                                  disabled={updatingOrder === order.id}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleStatusUpdate(order.id, status);
                                  }}
                                  className={
                                    status === "CANCELLED"
                                      ? "bg-red-600 text-white hover:bg-red-700"
                                      : "bg-amber-700 text-white hover:bg-amber-800"
                                  }
                                >
                                  {updatingOrder === order.id ? (
                                    <LoadingSpinner
                                      size="sm"
                                      label=""
                                      className="mr-1"
                                    />
                                  ) : null}
                                  {status === "CANCELLED"
                                    ? "Cancel Order"
                                    : `Mark as ${status.charAt(0) + status.slice(1).toLowerCase()}`}
                                </Button>
                              ))}
                              {(order.status === "SHIPPED" ||
                                order.status === "PROCESSING") && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-amber-200 text-amber-700 hover:bg-amber-50"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setTrackingOrderId(order.id);
                                    setTrackingInput(order.trackingId || "");
                                    setTrackingDialogOpen(true);
                                  }}
                                >
                                  <Hash className="mr-1 size-3" />
                                  {order.trackingId
                                    ? "Update Tracking"
                                    : "Add Tracking"}
                                </Button>
                              )}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Tracking ID Dialog */}
      <Dialog open={trackingDialogOpen} onOpenChange={setTrackingDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-amber-900">
              {trackingInput ? "Update" : "Add"} Tracking ID
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-amber-800">Tracking ID</Label>
              <Input
                value={trackingInput}
                onChange={(e) => setTrackingInput(e.target.value)}
                placeholder="e.g., IND123456789"
                className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setTrackingDialogOpen(false)}
                className="border-amber-200 text-amber-700"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddTracking}
                className="bg-amber-700 text-white hover:bg-amber-800"
              >
                Save Tracking ID
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
