"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  BarChart3,
  Download,
  Calendar,
  IndianRupee,
  ShoppingCart,
  TrendingUp,
  Star,
} from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useAuth } from "@/lib/auth-context";
import { formatPrice } from "@/lib/helpers";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface AdminStats {
  totalOrders: number;
  totalSales: number;
  monthlySales: { month: string; sales: number; orders: number }[];
}

interface StoreReport {
  id: string;
  name: string;
  totalSales: number;
  totalOrders: number;
  rating: number;
  topProducts: string[];
}

interface ProductReport {
  id: string;
  name: string;
  storeName: string;
  unitsSold: number;
  revenue: number;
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
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function AdminReportsPage() {
  useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [storeReports, setStoreReports] = useState<StoreReport[]>([]);
  const [productReports, setProductReports] = useState<ProductReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("platform");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, storesRes, productsRes] = await Promise.all([
        fetch("/api/admin/stats"),
        fetch("/api/admin/stores"),
        fetch("/api/products?limit=50"),
      ]);

      if (statsRes.ok) {
        const data = await statsRes.json();
        setStats(data);
      }

      if (storesRes.ok) {
        const data = await storesRes.json();
        const storesRaw = data.stores || data;
        const reports: StoreReport[] = storesRaw.map(
          (s: {
            id: string;
            name: string;
            rating: number;
            _count?: { orders: number; products: number };
            totalSales?: number;
            products?: { name: string; totalSold: number }[];
          }) => ({
            id: s.id,
            name: s.name,
            totalSales: s.totalSales || 0,
            totalOrders: s._count?.orders || 0,
            rating: s.rating || 0,
            topProducts: (s.products || [])
              .sort(
                (a: { totalSold: number }, b: { totalSold: number }) =>
                  b.totalSold - a.totalSold
              )
              .slice(0, 3)
              .map((p: { name: string }) => p.name),
          })
        );
        setStoreReports(reports);
      }

      if (productsRes.ok) {
        const data = await productsRes.json();
        const productsRaw = data.products || data;
        const reports: ProductReport[] = productsRaw.map(
          (p: {
            id: string;
            name: string;
            store: { name: string };
            totalSold: number;
            price: number;
          }) => ({
            id: p.id,
            name: p.name,
            storeName: p.store?.name || "Unknown",
            unitsSold: p.totalSold || 0,
            revenue: (p.totalSold || 0) * (p.price || 0),
          })
        );
        setProductReports(reports.sort((a, b) => b.revenue - a.revenue));
      }
    } catch (error) {
      console.error("Failed to fetch report data:", error);
      toast.error("Failed to load reports");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const exportCSV = (data: Record<string, unknown>[], filename: string) => {
    if (data.length === 0) {
      toast.error("No data to export");
      return;
    }

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(","),
      ...data.map((row) =>
        headers
          .map((h) => {
            const val = row[h];
            const str = String(val ?? "");
            return str.includes(",") ? `"${str}"` : str;
          })
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    toast.success("CSV exported successfully");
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
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-amber-900">Reports</h1>
          <p className="text-amber-600">
            Platform analytics and performance reports
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Calendar className="size-4 text-amber-500" />
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-36 border-amber-200 text-sm"
          />
          <span className="text-amber-400">—</span>
          <Input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-36 border-amber-200 text-sm"
          />
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div variants={itemVariants}>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-amber-100/50 border border-amber-200">
            <TabsTrigger
              value="platform"
              className="data-[state=active]:bg-white data-[state=active]:text-amber-900 gap-2"
            >
              <BarChart3 className="size-4" />
              Platform Sales
            </TabsTrigger>
            <TabsTrigger
              value="stores"
              className="data-[state=active]:bg-white data-[state=active]:text-amber-900 gap-2"
            >
              <TrendingUp className="size-4" />
              Store-wise
            </TabsTrigger>
            <TabsTrigger
              value="products"
              className="data-[state=active]:bg-white data-[state=active]:text-amber-900 gap-2"
            >
              <ShoppingCart className="size-4" />
              Product-wise
            </TabsTrigger>
          </TabsList>

          {/* Platform Sales Tab */}
          <TabsContent value="platform" className="mt-6 space-y-6">
            {/* Summary Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Card className="border-amber-100 shadow-sm">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-amber-600">Total Revenue</p>
                      <p className="text-2xl font-bold text-amber-900">
                        {formatPrice(stats?.totalSales || 0)}
                      </p>
                    </div>
                    <div className="rounded-lg bg-emerald-50 p-2.5">
                      <IndianRupee className="size-5 text-emerald-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-amber-100 shadow-sm">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-amber-600">Total Orders</p>
                      <p className="text-2xl font-bold text-amber-900">
                        {stats?.totalOrders || 0}
                      </p>
                    </div>
                    <div className="rounded-lg bg-blue-50 p-2.5">
                      <ShoppingCart className="size-5 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-amber-100 shadow-sm">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-amber-600">
                        Avg Order Value
                      </p>
                      <p className="text-2xl font-bold text-amber-900">
                        {stats?.totalOrders
                          ? formatPrice(
                              (stats.totalSales || 0) / stats.totalOrders
                            )
                          : "₹0"}
                      </p>
                    </div>
                    <div className="rounded-lg bg-purple-50 p-2.5">
                      <TrendingUp className="size-5 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="border-amber-100 shadow-sm">
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <CardTitle className="text-lg font-semibold text-amber-900">
                    Monthly Revenue
                  </CardTitle>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-amber-200 text-amber-700 hover:bg-amber-50"
                    onClick={() =>
                      exportCSV(
                        (stats?.monthlySales || []).map((m) => ({
                          Month: m.month,
                          Sales: m.sales,
                          Orders: m.orders,
                        })),
                        "platform_sales"
                      )
                    }
                  >
                    <Download className="size-4 mr-1" />
                    CSV
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="h-72">
                    {stats?.monthlySales && stats.monthlySales.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={stats.monthlySales}>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#fde68a"
                          />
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
                              "Revenue",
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
                        No sales data available.
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-amber-100 shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg font-semibold text-amber-900">
                    Order Trend
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-72">
                    {stats?.monthlySales && stats.monthlySales.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={stats.monthlySales}>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#fde68a"
                          />
                          <XAxis
                            dataKey="month"
                            tick={{ fill: "#92400e", fontSize: 12 }}
                            stroke="#d97706"
                          />
                          <YAxis
                            tick={{ fill: "#92400e", fontSize: 12 }}
                            stroke="#d97706"
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#fffbeb",
                              border: "1px solid #fde68a",
                              borderRadius: "8px",
                            }}
                          />
                          <Legend />
                          <Line
                            type="monotone"
                            dataKey="orders"
                            stroke="#d97706"
                            strokeWidth={2}
                            dot={{ fill: "#d97706", r: 4 }}
                            name="Orders"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-amber-500">
                        No order data available.
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Store-wise Tab */}
          <TabsContent value="stores" className="mt-6 space-y-4">
            <div className="flex justify-end">
              <Button
                size="sm"
                variant="outline"
                className="border-amber-200 text-amber-700 hover:bg-amber-50"
                onClick={() =>
                  exportCSV(
                    storeReports.map((s) => ({
                      Store: s.name,
                      "Total Sales": s.totalSales,
                      Orders: s.totalOrders,
                      Rating: s.rating,
                      "Top Products": s.topProducts.join("; "),
                    })),
                    "store_wise_report"
                  )
                }
              >
                <Download className="size-4 mr-1" />
                Export CSV
              </Button>
            </div>

            <Card className="border-amber-100 shadow-sm">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-amber-100 hover:bg-transparent">
                        <TableHead className="text-amber-700">Store</TableHead>
                        <TableHead className="text-amber-700 text-right">
                          Total Sales
                        </TableHead>
                        <TableHead className="text-amber-700 text-center">
                          Orders
                        </TableHead>
                        <TableHead className="text-amber-700 text-center">
                          Rating
                        </TableHead>
                        <TableHead className="text-amber-700">
                          Top Products
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {storeReports.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={5}
                            className="text-center text-amber-500 py-8"
                          >
                            No store data available.
                          </TableCell>
                        </TableRow>
                      ) : (
                        storeReports
                          .sort((a, b) => b.totalSales - a.totalSales)
                          .map((s) => (
                            <TableRow
                              key={s.id}
                              className="border-amber-50 hover:bg-amber-50/50"
                            >
                              <TableCell className="font-medium text-amber-900">
                                {s.name}
                              </TableCell>
                              <TableCell className="text-right font-medium text-amber-900">
                                {formatPrice(s.totalSales)}
                              </TableCell>
                              <TableCell className="text-center text-amber-700">
                                {s.totalOrders}
                              </TableCell>
                              <TableCell className="text-center">
                                <div className="flex items-center justify-center gap-1">
                                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                                  <span className="text-sm text-amber-700">
                                    {s.rating.toFixed(1)}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell className="text-amber-600 text-sm">
                                {s.topProducts.length > 0
                                  ? s.topProducts.join(", ")
                                  : "—"}
                              </TableCell>
                            </TableRow>
                          ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Product-wise Tab */}
          <TabsContent value="products" className="mt-6 space-y-4">
            <div className="flex justify-end">
              <Button
                size="sm"
                variant="outline"
                className="border-amber-200 text-amber-700 hover:bg-amber-50"
                onClick={() =>
                  exportCSV(
                    productReports.map((p) => ({
                      Product: p.name,
                      Store: p.storeName,
                      "Units Sold": p.unitsSold,
                      Revenue: p.revenue,
                    })),
                    "product_wise_report"
                  )
                }
              >
                <Download className="size-4 mr-1" />
                Export CSV
              </Button>
            </div>

            <Card className="border-amber-100 shadow-sm">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-amber-100 hover:bg-transparent">
                        <TableHead className="text-amber-700">
                          Product
                        </TableHead>
                        <TableHead className="text-amber-700">Store</TableHead>
                        <TableHead className="text-amber-700 text-center">
                          Units Sold
                        </TableHead>
                        <TableHead className="text-amber-700 text-right">
                          Revenue
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {productReports.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={4}
                            className="text-center text-amber-500 py-8"
                          >
                            No product data available.
                          </TableCell>
                        </TableRow>
                      ) : (
                        productReports.map((p) => (
                          <TableRow
                            key={p.id}
                            className="border-amber-50 hover:bg-amber-50/50"
                          >
                            <TableCell className="font-medium text-amber-900">
                              {p.name}
                            </TableCell>
                            <TableCell className="text-amber-700 text-sm">
                              {p.storeName}
                            </TableCell>
                            <TableCell className="text-center text-amber-700">
                              {p.unitsSold}
                            </TableCell>
                            <TableCell className="text-right font-medium text-amber-900">
                              {formatPrice(p.revenue)}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </motion.div>
    </motion.div>
  );
}
