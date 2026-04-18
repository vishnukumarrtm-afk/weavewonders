"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Package,
  ShoppingCart,
  Heart,
  IndianRupee,
  ArrowRight,
  Eye,
  Clock,
  Search,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { formatPrice } from "@/lib/helpers";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: string;
  createdAt: string;
  store: {
    id: string;
    name: string;
    slug: string;
  };
  items: OrderItem[];
}

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-200",
  PROCESSING: "bg-indigo-100 text-indigo-800 border-indigo-200",
  SHIPPED: "bg-purple-100 text-purple-800 border-purple-200",
  DELIVERED: "bg-green-100 text-green-800 border-green-200",
  CANCELLED: "bg-red-100 text-red-800 border-red-200",
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function DashboardHomePage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [activeOrders, setActiveOrders] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchDashboardData = async () => {
      try {
        const [ordersRes, wishlistRes, allOrdersRes] = await Promise.all([
          fetch(`/api/orders?userId=${user.id}&limit=5`),
          fetch(`/api/wishlist?userId=${user.id}`),
          fetch(`/api/orders?userId=${user.id}&limit=1000`),
        ]);

        if (ordersRes.ok) {
          const ordersData = await ordersRes.json();
          setOrders(ordersData.data || []);
          setTotalOrders(ordersData.pagination?.total || 0);
        }

        if (wishlistRes.ok) {
          const wishlistData = await wishlistRes.json();
          setWishlistCount(wishlistData.data?.length || 0);
        }

        if (allOrdersRes.ok) {
          const allOrdersData = await allOrdersRes.json();
          const allOrders: Order[] = allOrdersData.data || [];
          const active = allOrders.filter((o) =>
            ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED"].includes(o.status)
          ).length;
          setActiveOrders(active);

          const spent = allOrders
            .filter((o) => o.status !== "CANCELLED")
            .reduce((sum, o) => sum + o.total, 0);
          setTotalSpent(spent);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const statsCards = [
    {
      label: "Total Orders",
      value: totalOrders,
      icon: Package,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Active Orders",
      value: activeOrders,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "Wishlist Items",
      value: wishlistCount,
      icon: Heart,
      color: "text-pink-600",
      bg: "bg-pink-50",
    },
    {
      label: "Total Spent",
      value: formatPrice(totalSpent),
      icon: IndianRupee,
      color: "text-green-600",
      bg: "bg-green-50",
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8"
    >
      {/* Welcome Section */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold text-amber-900 md:text-3xl">
          Welcome back, {user?.name?.split(" ")[0] || "User"}!
        </h1>
        <p className="mt-1 text-amber-600">
          Here&apos;s an overview of your account activity.
        </p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat) => (
          <motion.div key={stat.label} variants={itemVariants}>
            <Card className="border-amber-100 shadow-sm transition-shadow hover:shadow-md">
              <CardContent className="flex items-center gap-4 p-5">
                <div
                  className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${stat.bg}`}
                >
                  <stat.icon className={`size-6 ${stat.color}`} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-amber-500">{stat.label}</p>
                  <p className="truncate text-xl font-bold text-amber-900">
                    {stat.value}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg text-amber-900">
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <Button
                asChild
                variant="outline"
                className="gap-2 border-amber-200 text-amber-800 hover:bg-amber-50"
              >
                <Link href="/products">
                  <Search className="size-4" />
                  Browse Products
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="gap-2 border-amber-200 text-amber-800 hover:bg-amber-50"
              >
                <Link href="/dashboard/cart">
                  <ShoppingCart className="size-4" />
                  View Cart
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="gap-2 border-amber-200 text-amber-800 hover:bg-amber-50"
              >
                <Link href="/dashboard/my-orders">
                  <Package className="size-4" />
                  Track Orders
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Recent Orders */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-lg text-amber-900">
              Recent Orders
            </CardTitle>
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="gap-1 text-amber-700 hover:text-amber-900"
            >
              <Link href="/dashboard/my-orders">
                View All
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {orders.length === 0 ? (
              <EmptyState
                icon={Package}
                title="No orders yet"
                description="Start shopping to see your orders here."
                actionLabel="Browse Products"
                actionHref="/products"
              />
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-amber-100">
                      <TableHead className="text-amber-700">Order #</TableHead>
                      <TableHead className="text-amber-700">Date</TableHead>
                      <TableHead className="text-amber-700">Store</TableHead>
                      <TableHead className="text-amber-700">Status</TableHead>
                      <TableHead className="text-right text-amber-700">
                        Total
                      </TableHead>
                      <TableHead className="text-right text-amber-700">
                        Action
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow
                        key={order.id}
                        className="border-amber-50 hover:bg-amber-50/50"
                      >
                        <TableCell className="font-medium text-amber-900">
                          {order.orderNumber}
                        </TableCell>
                        <TableCell className="text-amber-600">
                          {new Date(order.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </TableCell>
                        <TableCell className="text-amber-700">
                          {order.store?.name}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              statusColors[order.status] ||
                              "bg-gray-100 text-gray-800"
                            }
                          >
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-medium text-amber-900">
                          {formatPrice(order.total)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Link href="/dashboard/my-orders">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="gap-1 text-amber-700 hover:text-amber-900"
                            >
                              <Eye className="size-4" />
                              View
                            </Button>
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
