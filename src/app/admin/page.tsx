"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Users,
  Store,
  Box,
  ClipboardList,
  IndianRupee,
  UserCheck,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Activity,
  AlertTriangle,
  CheckCircle2,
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

interface AdminStats {
  totalUsers: number;
  totalWorkers: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  totalSales: number;
  recentOrders: {
    id: string;
    orderNumber: string;
    customer: string;
    store: string;
    total: number;
    status: string;
    createdAt: string;
  }[];
  monthlySales: { month: string; sales: number; orders: number }[];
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

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/admin/stats");
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (error) {
        console.error("Failed to fetch admin stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Users",
      value: stats?.totalUsers?.toString() || "0",
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
      href: "/admin/users",
    },
    {
      title: "Total Workers",
      value: stats?.totalWorkers?.toString() || "0",
      icon: UserCheck,
      color: "text-violet-600",
      bg: "bg-violet-50",
      href: "/admin/workers",
    },
    {
      title: "Total Stores",
      value: stats?.totalStores?.toString() || "0",
      icon: Store,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      href: "/admin/stores",
    },
    {
      title: "Total Products",
      value: stats?.totalProducts?.toString() || "0",
      icon: Box,
      color: "text-orange-600",
      bg: "bg-orange-50",
      href: "/admin/products",
    },
    {
      title: "Total Orders",
      value: stats?.totalOrders?.toString() || "0",
      icon: ClipboardList,
      color: "text-pink-600",
      bg: "bg-pink-50",
      href: "/admin/orders",
    },
    {
      title: "Total Sales",
      value: formatPrice(stats?.totalSales || 0),
      icon: IndianRupee,
      color: "text-amber-600",
      bg: "bg-amber-50",
      href: "/admin/reports",
    },
  ];

  const quickActions = [
    { label: "Manage Users", href: "/admin/users", icon: Users },
    { label: "Manage Stores", href: "/admin/stores", icon: Store },
    { label: "View Orders", href: "/admin/orders", icon: ClipboardList },
    { label: "Categories", href: "/admin/categories", icon: Box },
    { label: "Banners", href: "/admin/banners", icon: TrendingUp },
    { label: "Reports", href: "/admin/reports", icon: IndianRupee },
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
          Admin Dashboard
        </h1>
        <p className="text-amber-600">
          Welcome back, {user?.name}. Here&apos;s your platform overview.
        </p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <motion.div key={stat.title} variants={itemVariants}>
              <Link href={stat.href}>
                <Card className="border-amber-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-amber-600">
                          {stat.title}
                        </p>
                        <p className="text-xl font-bold text-amber-900">
                          {stat.value}
                        </p>
                      </div>
                      <div className={`rounded-lg p-2 ${stat.bg}`}>
                        <Icon className={`size-4 ${stat.color}`} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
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
                {stats?.monthlySales && stats.monthlySales.length > 0 ? (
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
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-amber-500">
                    No sales data available yet.
                  </div>
                )}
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
            <CardContent className="space-y-2">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Link key={action.href} href={action.href} className="block">
                    <Button
                      variant="outline"
                      className="w-full justify-start gap-3 border-amber-200 text-amber-800 hover:bg-amber-50 hover:text-amber-900 h-11"
                    >
                      <Icon className="size-4" />
                      {action.label}
                    </Button>
                  </Link>
                );
              })}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Platform Health */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold text-amber-900 flex items-center gap-2">
              <Activity className="size-5 text-amber-700" />
              Platform Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-4">
                <CheckCircle2 className="size-5 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-green-800">System Status</p>
                  <p className="text-xs text-green-600">All systems operational</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4">
                <ShieldCheck className="size-5 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-blue-800">Security</p>
                  <p className="text-xs text-blue-600">No issues detected</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
                <AlertTriangle className="size-5 text-amber-600" />
                <div>
                  <p className="text-sm font-medium text-amber-800">Pending Reviews</p>
                  <p className="text-xs text-amber-600">Check store approvals</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-lg border border-purple-200 bg-purple-50 p-4">
                <TrendingUp className="size-5 text-purple-600" />
                <div>
                  <p className="text-sm font-medium text-purple-800">Growth</p>
                  <p className="text-xs text-purple-600">Platform is growing</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Recent Orders */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-semibold text-amber-900">
              Recent Orders
            </CardTitle>
            <Link href="/admin/orders">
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
            {!stats?.recentOrders || stats.recentOrders.length === 0 ? (
              <p className="py-8 text-center text-sm text-amber-500">
                No orders yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-amber-100 hover:bg-transparent">
                      <TableHead className="text-amber-700">Order #</TableHead>
                      <TableHead className="text-amber-700">Customer</TableHead>
                      <TableHead className="text-amber-700">Store</TableHead>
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
                        <TableCell className="text-amber-700">
                          {order.store}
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
