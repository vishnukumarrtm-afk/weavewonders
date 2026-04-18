"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  IndianRupee,
  TrendingUp,
  Download,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  DollarSign,
} from "lucide-react";
import {
  LineChart,
  Line,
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface EarningsData {
  totalEarnings: number;
  thisMonthEarnings: number;
  pendingEarnings: number;
  growth: number;
  monthlyEarnings: { month: string; earnings: number }[];
  transactions: {
    id: string;
    orderNumber: string;
    date: string;
    items: number;
    amount: number;
    status: string;
  }[];
}

const earningsStatusColors: Record<string, string> = {
  PAID: "bg-green-100 text-green-700 border-green-200",
  PENDING: "bg-yellow-100 text-yellow-700 border-yellow-200",
  PROCESSING: "bg-blue-100 text-blue-700 border-blue-200",
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function WorkerEarningsPage() {
  const { user } = useAuth();
  const [earnings, setEarnings] = useState<EarningsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [filteredTransactions, setFilteredTransactions] = useState<
    EarningsData["transactions"]
  >([]);

  const fetchEarnings = useCallback(async () => {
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

      let url = `/api/worker/earnings?workerId=${workerId}`;
      if (startDate) url += `&startDate=${startDate}`;
      if (endDate) url += `&endDate=${endDate}`;

      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        const d = json.data || json;

        // Calculate this month's earnings from monthlyData
        const monthlyData = d.monthlyData || [];
        const thisMonthAmount = monthlyData.length > 0 ? monthlyData[monthlyData.length - 1]?.earnings ?? 0 : 0;
        const lastMonthAmount = monthlyData.length > 1 ? monthlyData[monthlyData.length - 2]?.earnings ?? 0 : 0;
        const growth = lastMonthAmount > 0
          ? ((thisMonthAmount - lastMonthAmount) / lastMonthAmount) * 100
          : 0;

        // Map orderEarnings to transactions format
        const transactions = (d.orderEarnings || []).map((o: { id: string; orderNumber: string; createdAt: string; total: number; status: string }) => ({
          id: o.id,
          orderNumber: o.orderNumber || o.id.slice(0, 8),
          date: o.createdAt,
          items: 1,
          amount: o.total,
          status: o.status,
        }));

        const mapped: EarningsData = {
          totalEarnings: d.totalEarnings ?? 0,
          thisMonthEarnings: thisMonthAmount,
          pendingEarnings: d.pendingWithdrawals ?? d.availableBalance ?? 0,
          growth,
          monthlyEarnings: monthlyData,
          transactions,
        };
        setEarnings(mapped);
        setFilteredTransactions(transactions);
      }
    } catch (error) {
      console.error("Failed to fetch earnings:", error);
      toast.error("Failed to load earnings data");
    } finally {
      setLoading(false);
    }
  }, [user, startDate, endDate]);

  useEffect(() => {
    fetchEarnings();
  }, [fetchEarnings]);

  useEffect(() => {
    if (!earnings) return;
    let txns = earnings.transactions || [];
    if (startDate) {
      txns = txns.filter(
        (t) => new Date(t.date) >= new Date(startDate)
      );
    }
    if (endDate) {
      txns = txns.filter(
        (t) => new Date(t.date) <= new Date(endDate + "T23:59:59")
      );
    }
    setFilteredTransactions(txns);
  }, [startDate, endDate, earnings]);

  const handleDownloadReport = () => {
    if (!filteredTransactions.length) {
      toast.error("No data to download");
      return;
    }

    const headers = ["Order #", "Date", "Items", "Amount", "Status"];
    const rows = filteredTransactions.map((t) => [
      t.orderNumber,
      new Date(t.date).toLocaleDateString("en-IN"),
      t.items.toString(),
      t.amount.toFixed(2),
      t.status,
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `earnings-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Report downloaded");
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!earnings) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-amber-900">Earnings</h1>
        <EmptyState
          icon={Wallet}
          title="No Earnings Data"
          description="Your earnings will appear here once you start receiving orders."
        />
      </div>
    );
  }

  const summaryCards = [
    {
      title: "Total Earnings",
      value: formatPrice(earnings.totalEarnings),
      icon: IndianRupee,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "This Month",
      value: formatPrice(earnings.thisMonthEarnings),
      icon: TrendingUp,
      growth: earnings.growth,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Pending Payout",
      value: formatPrice(earnings.pendingEarnings),
      icon: Wallet,
      color: "text-amber-600",
      bg: "bg-amber-50",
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
      <motion.div
        variants={itemVariants}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-amber-900">Earnings</h1>
          <p className="text-amber-600">Track your revenue and payouts</p>
        </div>
        <Button
          onClick={handleDownloadReport}
          variant="outline"
          className="border-amber-200 text-amber-700 hover:bg-amber-50 gap-2"
        >
          <Download className="size-4" />
          Download Report
        </Button>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <motion.div key={card.title} variants={itemVariants}>
              <Card className="border-amber-100 shadow-sm">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-amber-600">
                        {card.title}
                      </p>
                      <p className="text-2xl font-bold text-amber-900">
                        {card.value}
                      </p>
                    </div>
                    <div className={`rounded-lg p-2.5 ${card.bg}`}>
                      <Icon className={`size-5 ${card.color}`} />
                    </div>
                  </div>
                  {card.growth !== undefined && (
                    <div className="mt-3 flex items-center gap-1 text-xs">
                      {card.growth >= 0 ? (
                        <ArrowUpRight className="size-3 text-emerald-500" />
                      ) : (
                        <ArrowDownRight className="size-3 text-red-500" />
                      )}
                      <span
                        className={
                          card.growth >= 0
                            ? "text-emerald-600"
                            : "text-red-600"
                        }
                      >
                        {card.growth >= 0 ? "+" : ""}
                        {card.growth.toFixed(1)}%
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

      {/* Monthly Chart */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold text-amber-900">
              Monthly Earnings
            </CardTitle>
          </CardHeader>
          <CardContent>
            {earnings.monthlyEarnings.length === 0 ? (
              <div className="flex h-64 items-center justify-center text-amber-500 text-sm">
                No earnings data available yet
              </div>
            ) : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={earnings.monthlyEarnings}>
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
                        "Earnings",
                      ]}
                    />
                    <Line
                      type="monotone"
                      dataKey="earnings"
                      stroke="#d97706"
                      strokeWidth={2.5}
                      dot={{ fill: "#d97706", strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, fill: "#92400e" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Date Filter */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardContent className="p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex items-center gap-2 text-sm text-amber-700">
                <Filter className="size-4" />
                <span className="font-medium">Filter by date:</span>
              </div>
              <div className="flex flex-1 flex-wrap gap-3">
                <div className="space-y-1">
                  <Label className="text-xs text-amber-600">From</Label>
                  <Input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="border-amber-200 focus:border-amber-400 focus:ring-amber-400 w-44"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-amber-600">To</Label>
                  <Input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="border-amber-200 focus:border-amber-400 focus:ring-amber-400 w-44"
                  />
                </div>
                {(startDate || endDate) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setStartDate("");
                      setEndDate("");
                    }}
                    className="self-end text-amber-600 hover:text-amber-800"
                  >
                    Clear
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Transactions Table */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-semibold text-amber-900">
              Earnings History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredTransactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <DollarSign className="size-10 text-amber-300 mb-2" />
                <p className="text-sm text-amber-500">
                  No transactions found for the selected period
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-amber-100 hover:bg-transparent">
                      <TableHead className="text-amber-700">Order #</TableHead>
                      <TableHead className="text-amber-700">Date</TableHead>
                      <TableHead className="text-amber-700 text-center">Items</TableHead>
                      <TableHead className="text-amber-700 text-right">Amount</TableHead>
                      <TableHead className="text-amber-700 text-center">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTransactions.map((txn) => (
                      <TableRow
                        key={txn.id}
                        className="border-amber-50 hover:bg-amber-50/50"
                      >
                        <TableCell className="font-medium text-amber-900">
                          {txn.orderNumber}
                        </TableCell>
                        <TableCell className="text-amber-600 text-sm">
                          {new Date(txn.date).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </TableCell>
                        <TableCell className="text-center text-amber-700">
                          {txn.items}
                        </TableCell>
                        <TableCell className="text-right font-semibold text-amber-900">
                          {formatPrice(txn.amount)}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge
                            variant="outline"
                            className={
                              earningsStatusColors[txn.status] ||
                              "bg-gray-100 text-gray-700 border-gray-200"
                            }
                          >
                            {txn.status}
                          </Badge>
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
