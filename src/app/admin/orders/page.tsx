"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  ClipboardList,
  Search,
  MoreHorizontal,
  Eye,
  XCircle,
  RotateCcw,
  Filter,
  Calendar,
  Package,
  User,
  MapPin,
  CreditCard,
  Hash,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { formatPrice, getProductImage } from "@/lib/helpers";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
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

interface OrderRecord {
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
  store: {
    id: string;
    name: string;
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

const paymentStatusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  paid: "bg-green-100 text-green-800 border-green-200",
  failed: "bg-red-100 text-red-800 border-red-200",
  refunded: "bg-gray-100 text-gray-800 border-gray-200",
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
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function AdminOrdersPage() {
  useAuth();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [detailsOrder, setDetailsOrder] = useState<OrderRecord | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [cancelDialog, setCancelDialog] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || data);
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusUpdate = async (orderId: string, status: string) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        toast.success(`Order ${status.toLowerCase()} successfully`);
        fetchOrders();
        if (detailsOpen) {
          const updated = orders.find((o) => o.id === orderId);
          if (updated) {
            setDetailsOrder({ ...updated, status });
          }
        }
      } else {
        toast.error("Failed to update order");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!selectedOrder) return;
    await handleStatusUpdate(selectedOrder.id, "CANCELLED");
    setCancelDialog(false);
    setSelectedOrder(null);
  };

  const handleRefund = async (order: OrderRecord) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus: "refunded" }),
      });
      if (res.ok) {
        toast.success("Refund processed successfully");
        fetchOrders();
      } else {
        toast.error("Failed to process refund");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setActionLoading(false);
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchSearch =
      o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.store.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus =
      statusFilter === "ALL" || o.status === statusFilter;
    const orderDate = new Date(o.createdAt);
    const matchDateFrom = !dateFrom || orderDate >= new Date(dateFrom);
    const matchDateTo = !dateTo || orderDate <= new Date(dateTo + "T23:59:59");
    return matchSearch && matchStatus && matchDateFrom && matchDateTo;
  });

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
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-amber-900">Order Management</h1>
          <p className="text-amber-600">
            Monitor and manage all orders across the platform
          </p>
        </div>
        <Badge variant="outline" className="border-amber-200 text-amber-700">
          {orders.length} total orders
        </Badge>
      </motion.div>

      {/* Filters */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardContent className="p-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-amber-400" />
                <Input
                  placeholder="Search by order #, customer, or store..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                />
              </div>
              <div className="flex flex-wrap gap-3">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40 border-amber-200">
                    <Filter className="mr-2 size-4 text-amber-500" />
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Status</SelectItem>
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                    <SelectItem value="PROCESSING">Processing</SelectItem>
                    <SelectItem value="SHIPPED">Shipped</SelectItem>
                    <SelectItem value="DELIVERED">Delivered</SelectItem>
                    <SelectItem value="CANCELLED">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex items-center gap-2">
                  <Calendar className="size-4 text-amber-500" />
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="w-36 border-amber-200 text-sm"
                    placeholder="From"
                  />
                  <span className="text-amber-400">—</span>
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-36 border-amber-200 text-sm"
                    placeholder="To"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Orders Table */}
      <motion.div variants={itemVariants}>
        {filteredOrders.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No Orders Found"
            description={
              searchQuery || statusFilter !== "ALL" || dateFrom || dateTo
                ? "No orders match your current filters."
                : "No orders have been placed yet."
            }
          />
        ) : (
          <Card className="border-amber-100 shadow-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-amber-100 hover:bg-transparent">
                      <TableHead className="text-amber-700">Order #</TableHead>
                      <TableHead className="text-amber-700">Customer</TableHead>
                      <TableHead className="text-amber-700">Store</TableHead>
                      <TableHead className="text-amber-700 text-center">Items</TableHead>
                      <TableHead className="text-amber-700 text-right">Total</TableHead>
                      <TableHead className="text-amber-700">Payment</TableHead>
                      <TableHead className="text-amber-700">Status</TableHead>
                      <TableHead className="text-amber-700">Date</TableHead>
                      <TableHead className="text-amber-700 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.map((o) => (
                      <TableRow
                        key={o.id}
                        className="border-amber-50 hover:bg-amber-50/50"
                      >
                        <TableCell className="font-medium text-amber-900">
                          {o.orderNumber}
                        </TableCell>
                        <TableCell className="text-amber-700 text-sm">
                          {o.user.name}
                        </TableCell>
                        <TableCell className="text-amber-700 text-sm">
                          {o.store.name}
                        </TableCell>
                        <TableCell className="text-center text-amber-700">
                          {o.items?.length ?? 0}
                        </TableCell>
                        <TableCell className="text-right font-medium text-amber-900">
                          {formatPrice(o.total)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              paymentStatusColors[o.paymentStatus] ||
                              "bg-gray-100 text-gray-800"
                            }
                          >
                            {o.paymentStatus}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              statusColors[o.status] ||
                              "bg-gray-100 text-gray-800"
                            }
                          >
                            {o.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-amber-600 text-sm">
                          {new Date(o.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-amber-600 hover:text-amber-900 hover:bg-amber-50"
                              >
                                <MoreHorizontal className="size-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                className="gap-2"
                                onClick={() => {
                                  setDetailsOrder(o);
                                  setDetailsOpen(true);
                                }}
                              >
                                <Eye className="size-4" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              {o.status !== "CANCELLED" &&
                                o.status !== "DELIVERED" && (
                                  <DropdownMenuItem
                                    className="gap-2 text-red-600 focus:text-red-600"
                                    onClick={() => {
                                      setSelectedOrder(o);
                                      setCancelDialog(true);
                                    }}
                                  >
                                    <XCircle className="size-4" />
                                    Cancel Order
                                  </DropdownMenuItem>
                                )}
                              {(o.status === "CANCELLED" ||
                                o.status === "DELIVERED") &&
                                o.paymentStatus === "paid" && (
                                  <DropdownMenuItem
                                    className="gap-2 text-orange-600 focus:text-orange-600"
                                    onClick={() => handleRefund(o)}
                                    disabled={actionLoading}
                                  >
                                    <RotateCcw className="size-4" />
                                    Process Refund
                                  </DropdownMenuItem>
                                )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </motion.div>

      {/* Order Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-amber-900">Order Details</DialogTitle>
          </DialogHeader>
          {detailsOrder && (
            <div className="space-y-5">
              {/* Order Header */}
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Hash className="size-4 text-amber-500" />
                    <span className="font-semibold text-amber-900">
                      {detailsOrder.orderNumber}
                    </span>
                  </div>
                  <p className="text-sm text-amber-600">
                    Placed on{" "}
                    {new Date(detailsOrder.createdAt).toLocaleDateString(
                      "en-IN",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }
                    )}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className={
                    statusColors[detailsOrder.status] ||
                    "bg-gray-100 text-gray-800"
                  }
                >
                  {detailsOrder.status}
                </Badge>
              </div>

              <Separator className="bg-amber-100" />

              {/* Customer & Delivery Info */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-amber-800 flex items-center gap-2">
                    <User className="size-4" />
                    Customer
                  </h4>
                  <div className="rounded-lg border border-amber-100 bg-amber-50/50 p-3 text-sm">
                    <p className="font-medium text-amber-900">
                      {detailsOrder.user.name}
                    </p>
                    <p className="text-amber-600">{detailsOrder.user.email}</p>
                    {detailsOrder.user.phone && (
                      <p className="text-amber-600">{detailsOrder.user.phone}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-amber-800 flex items-center gap-2">
                    <MapPin className="size-4" />
                    Delivery Address
                  </h4>
                  <div className="rounded-lg border border-amber-100 bg-amber-50/50 p-3 text-sm">
                    <p className="font-medium text-amber-900">
                      {detailsOrder.address.fullName}
                    </p>
                    <p className="text-amber-600">
                      {detailsOrder.address.street}
                    </p>
                    <p className="text-amber-600">
                      {detailsOrder.address.city}, {detailsOrder.address.state}{" "}
                      - {detailsOrder.address.pincode}
                    </p>
                    <p className="text-amber-600">
                      {detailsOrder.address.phone}
                    </p>
                  </div>
                </div>
              </div>

              <Separator className="bg-amber-100" />

              {/* Order Items */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-amber-800 flex items-center gap-2">
                  <Package className="size-4" />
                  Items ({detailsOrder.items?.length ?? 0})
                </h4>
                <div className="space-y-2">
                  {detailsOrder.items?.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-lg border border-amber-100 bg-amber-50/50 p-3"
                    >
                      <div className="size-12 rounded border border-amber-100 overflow-hidden bg-white shrink-0">
                        <img
                          src={getProductImage(item.product.images)}
                          alt={item.product.name}
                          className="size-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-amber-900 text-sm truncate">
                          {item.product.name}
                        </p>
                        <p className="text-xs text-amber-600">
                          Qty: {item.quantity} &times; {formatPrice(item.price)}
                        </p>
                      </div>
                      <p className="font-medium text-amber-900 text-sm">
                        {formatPrice(item.total)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <Separator className="bg-amber-100" />

              {/* Payment Info */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-amber-800 flex items-center gap-2">
                  <CreditCard className="size-4" />
                  Payment
                </h4>
                <div className="rounded-lg border border-amber-100 bg-amber-50/50 p-3 text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-amber-600">Subtotal</span>
                    <span className="text-amber-900">
                      {formatPrice(detailsOrder.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-600">Shipping</span>
                    <span className="text-amber-900">
                      {formatPrice(detailsOrder.shipping)}
                    </span>
                  </div>
                  <Separator className="bg-amber-100 my-1" />
                  <div className="flex justify-between font-medium">
                    <span className="text-amber-800">Total</span>
                    <span className="text-amber-900">
                      {formatPrice(detailsOrder.total)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1">
                    <span className="text-amber-600">Method</span>
                    <span className="text-amber-900">
                      {detailsOrder.paymentMethod}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-600">Status</span>
                    <Badge
                      variant="outline"
                      className={
                        paymentStatusColors[detailsOrder.paymentStatus] ||
                        "bg-gray-100 text-gray-800"
                      }
                    >
                      {detailsOrder.paymentStatus}
                    </Badge>
                  </div>
                  {detailsOrder.trackingId && (
                    <div className="flex justify-between pt-1">
                      <span className="text-amber-600">Tracking ID</span>
                      <span className="text-amber-900 font-mono text-xs">
                        {detailsOrder.trackingId}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Order Timeline */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-amber-800">Timeline</h4>
                <div className="space-y-2">
                  {[
                    {
                      label: "Order Placed",
                      date: detailsOrder.createdAt,
                      done: true,
                    },
                    {
                      label: "Confirmed",
                      date: detailsOrder.status !== "PENDING" ? detailsOrder.updatedAt : null,
                      done: ["CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"].includes(detailsOrder.status),
                    },
                    {
                      label: "Processing",
                      date: ["PROCESSING", "SHIPPED", "DELIVERED"].includes(detailsOrder.status) ? detailsOrder.updatedAt : null,
                      done: ["PROCESSING", "SHIPPED", "DELIVERED"].includes(detailsOrder.status),
                    },
                    {
                      label: "Shipped",
                      date: ["SHIPPED", "DELIVERED"].includes(detailsOrder.status) ? detailsOrder.updatedAt : null,
                      done: ["SHIPPED", "DELIVERED"].includes(detailsOrder.status),
                    },
                    {
                      label: "Delivered",
                      date: detailsOrder.status === "DELIVERED" ? detailsOrder.updatedAt : null,
                      done: detailsOrder.status === "DELIVERED",
                    },
                  ].map((step, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div
                        className={`size-3 rounded-full ${
                          step.done ? "bg-green-500" : "bg-amber-200"
                        }`}
                      />
                      <div className="flex-1 flex items-center justify-between">
                        <span
                          className={`text-sm ${
                            step.done ? "text-amber-900 font-medium" : "text-amber-400"
                          }`}
                        >
                          {step.label}
                        </span>
                        {step.date && (
                          <span className="text-xs text-amber-500">
                            {new Date(step.date).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                            })}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <Dialog open={cancelDialog} onOpenChange={setCancelDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-amber-900">Cancel Order</DialogTitle>
            <DialogDescription className="text-amber-600">
              Are you sure you want to cancel order{" "}
              <span className="font-semibold text-amber-800">
                {selectedOrder?.orderNumber}
              </span>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setCancelDialog(false)}
              className="border-amber-200"
            >
              Keep Order
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancel}
              disabled={actionLoading}
            >
              {actionLoading ? "Cancelling..." : "Cancel Order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
