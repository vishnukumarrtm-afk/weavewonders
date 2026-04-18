"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  IndianRupee,
  Package,
  Clock,
  Star,
  Plus,
  ClipboardList,
  Store,
  ArrowRight,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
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

interface WorkerStats {
  totalSales: number;
  totalOrders: number;
  pendingOrders: number;
  storeRating: number;
  monthlySales: { month: string; sales: number; orders: number }[];
  recentOrders: {
    id: string;
    orderNumber: string;
    customer: string;
    items: number;
    total: number;
    status: string;
    createdAt: string;
  }[];
  salesGrowth: number;
  ordersGrowth: number;
}

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-200",
  PROCESSING: "bg-purple-100 text-purple-800 border-purple-200",
  SHIPPED: "bg-indigo-100 text-indigo-800 border-indigo-200",
  DELIVERED: "bg-green-100 text-green-800 border-green-200",
  CANCELLED: "bg-red-100 text-red-800 border-red-200",
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function WorkerDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<WorkerStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;
      try {
        const meRes = await fetch(`/api/auth/me?uid=${user.firebaseUid}`);
        if (!meRes.ok) return;
        const meData = await meRes.json();
        const workerId = meData.data?.worker?.id;
        if (!workerId) {
          setLoading(false);
          return;
        }

        const statsRes = await fetch(`/api/worker/stats?workerId=${workerId}`);
        if (statsRes.ok) {
          const data = await statsRes.json();
          const d = data.data || data;
          setStats({
            totalSales: d.totalSales ?? 0,
            totalOrders: d.totalOrders ?? 0,
            pendingOrders: d.pendingOrders ?? 0,
            storeRating: d.storeRating ?? 0,
            monthlySales: (d.monthlySalesData || []).map((m: { month: string; sales: number }) => ({
              month: m.month,
              sales: m.sales,
              orders: 0,
            })),
            recentOrders: d.recentOrders || [],
            salesGrowth: d.salesGrowth ?? 0,
            ordersGrowth: d.ordersGrowth ?? 0,
          });
        }
      } catch (error) {
        console.error("Failed to fetch worker stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [user]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-amber-900">
            Welcome, {user?.name}!
          </h1>
          <p className="text-amber-600">
            Get started by setting up your store
          </p>
        </div>
        <EmptyState
          icon={Store}
          title="No Store Found"
          description="Create your store to start selling handloom products on WeaveWonders."
          actionLabel="Create Store"
          actionHref="/worker/store"
        />
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Sales",
      value: formatPrice(stats.totalSales),
      icon: IndianRupee,
      growth: stats.salesGrowth,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Total Orders",
      value: stats.totalOrders.toString(),
      icon: Package,
      growth: stats.ordersGrowth,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Pending Orders",
      value: stats.pendingOrders.toString(),
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Store Rating",
      value: stats.storeRating.toFixed(1),
      icon: Star,
      color: "text-yellow-600",
      bg: "bg-yellow-50",
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold text-amber-900">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-amber-600">
          Here&apos;s an overview of your store performance
        </p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <motion.div key={stat.title} variants={itemVariants}>
              <Card className="border-amber-100 shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-amber-600">
                        {stat.title}
                      </p>
                      <p className="text-2xl font-bold text-amber-900">
                        {stat.value}
                      </p>
                    </div>
                    <div className={`rounded-lg p-2.5 ${stat.bg}`}>
                      <Icon className={`size-5 ${stat.color}`} />
                    </div>
                  </div>
                  {stat.growth !== undefined && (
                    <div className="mt-3 flex items-center gap-1 text-xs">
                      {stat.growth >= 0 ? (
                        <TrendingUp className="size-3 text-emerald-500" />
                      ) : (
                        <TrendingDown className="size-3 text-red-500" />
                      )}
                      <span
                        className={
                          stat.growth >= 0
                            ? "text-emerald-600"
                            : "text-red-600"
                        }
                      >
                        {stat.growth >= 0 ? "+" : ""}
                        {stat.growth.toFixed(1)}%
                      </span>
                      <span className="text-amber-500">vs last month</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Chart & Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Monthly Sales Chart */}
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card className="border-amber-100 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-semibold text-amber-900">
                Monthly Sales
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.monthlySales}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#fde68a" />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: "#92400e", fontSize: 12 }}
                      stroke="#d97706"
                    />
                    <YAxis
                      tick={{ fill: "#92400e", fontSize: 12 }}
                      stroke="#d97706"
                      tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#fffbeb",
                        border: "1px solid #fde68a",
                        borderRadius: "8px",
                      }}
                      formatter={(value) => [
                        formatPrice(Number(value)),
                        "Sales",
                      ]}
                    />
                    <Bar
                      dataKey="sales"
                      fill="#d97706"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={48}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={itemVariants}>
          <Card className="border-amber-100 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-semibold text-amber-900">
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                asChild
                variant="outline"
                className="w-full justify-start gap-3 border-amber-200 text-amber-800 hover:bg-amber-50 hover:text-amber-900 h-12"
              >
                <Link href="/worker/products" className="block">
                  <Plus className="size-4" />
                  Add New Product
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full justify-start gap-3 border-amber-200 text-amber-800 hover:bg-amber-50 hover:text-amber-900 h-12"
              >
                <Link href="/worker/orders" className="block">
                  <ClipboardList className="size-4" />
                  View Orders
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full justify-start gap-3 border-amber-200 text-amber-800 hover:bg-amber-50 hover:text-amber-900 h-12"
              >
                <Link href="/worker/store" className="block">
                  <Store className="size-4" />
                  Manage Store
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full justify-start gap-3 border-amber-200 text-amber-800 hover:bg-amber-50 hover:text-amber-900 h-12"
              >
                <Link href="/worker/earnings" className="block">
                  <IndianRupee className="size-4" />
                  View Earnings
                </Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Orders */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-semibold text-amber-900">
              Recent Orders
            </CardTitle>
            <Link href="/worker/orders">
              <Button
                variant="ghost"
                size="sm"
                className="text-amber-700 hover:text-amber-900 hover:bg-amber-50 gap-1"
              >
                View All
                <ArrowRight className="size-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {(!stats.recentOrders || stats.recentOrders.length === 0) ? (
              <p className="py-8 text-center text-sm text-amber-500">
                No orders yet. Products need to be listed first.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-amber-100 hover:bg-transparent">
                      <TableHead className="text-amber-700">Order #</TableHead>
                      <TableHead className="text-amber-700">Customer</TableHead>
                      <TableHead className="text-amber-700 text-center">Items</TableHead>
                      <TableHead className="text-amber-700 text-right">Total</TableHead>
                      <TableHead className="text-amber-700">Status</TableHead>
                      <TableHead className="text-amber-700">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stats.recentOrders.map((order) => (
                      <TableRow
                        key={order.id}
                        className="border-amber-50 hover:bg-amber-50/50"
                      >
                        <TableCell className="font-medium text-amber-900">
                          {order.orderNumber}
                        </TableCell>
                        <TableCell className="text-amber-700">
                          {order.customer}
                        </TableCell>
                        <TableCell className="text-center text-amber-700">
                          {order.items}
                        </TableCell>
                        <TableCell className="text-right font-medium text-amber-900">
                          {formatPrice(order.total)}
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
                        <TableCell className="text-amber-600 text-sm">
                          {new Date(order.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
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
