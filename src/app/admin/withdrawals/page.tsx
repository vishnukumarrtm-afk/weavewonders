"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  Banknote,
  Search,
  CheckCircle,
  XCircle,
  CreditCard,
  Filter,
  AlertCircle,
  Clock,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { formatPrice, getInitials } from "@/lib/helpers";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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

interface WithdrawalRecord {
  id: string;
  amount: number;
  status: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  worker: {
    id: string;
    bankName: string | null;
    bankAccount: string | null;
    bankIfsc: string | null;
    user: {
      id: string;
      name: string;
      email: string;
    };
    store: {
      id: string;
      name: string;
    } | null;
  };
}

const withdrawStatusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
  APPROVED: "bg-blue-100 text-blue-800 border-blue-200",
  REJECTED: "bg-red-100 text-red-800 border-red-200",
  PAID: "bg-green-100 text-green-800 border-green-200",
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

export default function AdminWithdrawalsPage() {
  useAuth();
  const [withdrawals, setWithdrawals] = useState<WithdrawalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectDialog, setRejectDialog] = useState(false);
  const [selectedWithdrawal, setSelectedWithdrawal] =
    useState<WithdrawalRecord | null>(null);
  const [rejectNotes, setRejectNotes] = useState("");

  const fetchWithdrawals = useCallback(async () => {
    try {
      const res = await fetch("/api/withdrawals");
      if (res.ok) {
        const data = await res.json();
        setWithdrawals(data.withdrawals || data);
      }
    } catch (error) {
      console.error("Failed to fetch withdrawals:", error);
      toast.error("Failed to load withdrawals");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWithdrawals();
  }, [fetchWithdrawals]);

  const handleAction = async (
    withdrawal: WithdrawalRecord,
    status: string,
    notes?: string
  ) => {
    setActionLoading(true);
    try {
      const res = await fetch("/api/withdrawals", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          withdrawalId: withdrawal.id,
          status,
          notes: notes || undefined,
        }),
      });
      if (res.ok) {
        toast.success(`Withdrawal ${status.toLowerCase()} successfully`);
        fetchWithdrawals();
      } else {
        toast.error("Failed to update withdrawal");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedWithdrawal) return;
    await handleAction(selectedWithdrawal, "REJECTED", rejectNotes);
    setRejectDialog(false);
    setSelectedWithdrawal(null);
    setRejectNotes("");
  };

  const pendingWithdrawals = withdrawals.filter(
    (w) => w.status === "PENDING"
  );

  const filteredWithdrawals = withdrawals.filter((w) => {
    const matchSearch =
      w.worker.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (w.worker.store?.name || "")
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
    const matchStatus =
      statusFilter === "ALL" || w.status === statusFilter;
    return matchSearch && matchStatus;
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
          <h1 className="text-2xl font-bold text-amber-900">
            Withdrawal Management
          </h1>
          <p className="text-amber-600">
            Manage worker withdrawal requests
          </p>
        </div>
        <div className="flex items-center gap-2">
          {pendingWithdrawals.length > 0 && (
            <Badge variant="outline" className="border-yellow-200 text-yellow-700">
              <Clock className="size-3 mr-1" />
              {pendingWithdrawals.length} pending
            </Badge>
          )}
          <Badge variant="outline" className="border-amber-200 text-amber-700">
            {withdrawals.length} total
          </Badge>
        </div>
      </motion.div>

      {/* Pending Requests */}
      {pendingWithdrawals.length > 0 && statusFilter === "ALL" && (
        <motion.div variants={itemVariants}>
          <Card className="border-yellow-200 bg-yellow-50/50 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-semibold text-yellow-800 flex items-center gap-2">
                <AlertCircle className="size-5" />
                Pending Withdrawal Requests ({pendingWithdrawals.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pendingWithdrawals.slice(0, 5).map((w) => (
                  <div
                    key={w.id}
                    className="flex items-center justify-between rounded-lg border border-yellow-200 bg-white p-4"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="size-10">
                        <AvatarFallback className="bg-yellow-100 text-yellow-800 text-sm font-medium">
                          {getInitials(w.worker.user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-amber-900">
                          {w.worker.user.name}
                        </p>
                        <p className="text-sm text-amber-600">
                          {w.worker.store?.name || "No store"} &middot;{" "}
                          {new Date(w.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="font-bold text-amber-900 text-lg">
                        {formatPrice(w.amount)}
                      </p>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700 text-white"
                          onClick={() => handleAction(w, "APPROVED")}
                          disabled={actionLoading}
                        >
                          <CheckCircle className="size-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => {
                            setSelectedWithdrawal(w);
                            setRejectDialog(true);
                          }}
                          disabled={actionLoading}
                        >
                          <XCircle className="size-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Filters */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardContent className="p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-amber-400" />
                <Input
                  placeholder="Search by worker name or store..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40 border-amber-200">
                  <Filter className="mr-2 size-4 text-amber-500" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                  <SelectItem value="PAID">Paid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Withdrawals Table */}
      <motion.div variants={itemVariants}>
        {filteredWithdrawals.length === 0 ? (
          <EmptyState
            icon={Banknote}
            title="No Withdrawals Found"
            description={
              searchQuery || statusFilter !== "ALL"
                ? "No withdrawals match your current filters."
                : "No withdrawal requests have been made yet."
            }
          />
        ) : (
          <Card className="border-amber-100 shadow-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-amber-100 hover:bg-transparent">
                      <TableHead className="text-amber-700">Worker</TableHead>
                      <TableHead className="text-amber-700">Store</TableHead>
                      <TableHead className="text-amber-700 text-right">Amount</TableHead>
                      <TableHead className="text-amber-700">Bank Details</TableHead>
                      <TableHead className="text-amber-700">Status</TableHead>
                      <TableHead className="text-amber-700">Requested</TableHead>
                      <TableHead className="text-amber-700">Notes</TableHead>
                      <TableHead className="text-amber-700 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredWithdrawals.map((w) => (
                      <TableRow
                        key={w.id}
                        className={`border-amber-50 hover:bg-amber-50/50 ${
                          w.status === "PENDING" ? "bg-yellow-50/30" : ""
                        }`}
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="size-9">
                              <AvatarFallback className="bg-amber-100 text-amber-800 text-xs font-medium">
                                {getInitials(w.worker.user.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-amber-900 text-sm">
                                {w.worker.user.name}
                              </p>
                              <p className="text-xs text-amber-500">
                                {w.worker.user.email}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-amber-700 text-sm">
                          {w.worker.store?.name || "—"}
                        </TableCell>
                        <TableCell className="text-right font-bold text-amber-900">
                          {formatPrice(w.amount)}
                        </TableCell>
                        <TableCell className="text-amber-700 text-xs">
                          {w.worker.bankName ? (
                            <div>
                              <p>{w.worker.bankName}</p>
                              <p className="font-mono">
                                {w.worker.bankAccount}
                              </p>
                            </div>
                          ) : (
                            <span className="text-amber-400 italic">
                              Not provided
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              withdrawStatusColors[w.status] ||
                              "bg-gray-100 text-gray-800"
                            }
                          >
                            {w.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-amber-600 text-sm">
                          {new Date(w.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </TableCell>
                        <TableCell className="text-amber-600 text-sm max-w-32 truncate">
                          {w.notes || "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            {w.status === "PENDING" && (
                              <>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="text-green-600 hover:text-green-700 hover:bg-green-50 h-8 px-2"
                                  onClick={() => handleAction(w, "APPROVED")}
                                  disabled={actionLoading}
                                  title="Approve"
                                >
                                  <CheckCircle className="size-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 px-2"
                                  onClick={() => {
                                    setSelectedWithdrawal(w);
                                    setRejectDialog(true);
                                  }}
                                  disabled={actionLoading}
                                  title="Reject"
                                >
                                  <XCircle className="size-4" />
                                </Button>
                              </>
                            )}
                            {w.status === "APPROVED" && (
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 h-8 px-2"
                                onClick={() => handleAction(w, "PAID")}
                                disabled={actionLoading}
                                title="Mark as Paid"
                              >
                                <CreditCard className="size-4" />
                              </Button>
                            )}
                          </div>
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

      {/* Reject Dialog with Notes */}
      <Dialog open={rejectDialog} onOpenChange={setRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-amber-900">
              Reject Withdrawal
            </DialogTitle>
            <DialogDescription className="text-amber-600">
              Rejecting withdrawal request of{" "}
              <span className="font-semibold text-amber-800">
                {selectedWithdrawal
                  ? formatPrice(selectedWithdrawal.amount)
                  : ""}
              </span>{" "}
              from{" "}
              <span className="font-semibold text-amber-800">
                {selectedWithdrawal?.worker.user.name}
              </span>
              .
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-amber-800">
                Rejection Reason (optional)
              </Label>
              <Textarea
                placeholder="Provide a reason for rejection..."
                value={rejectNotes}
                onChange={(e) => setRejectNotes(e.target.value)}
                className="mt-1.5 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setRejectDialog(false);
                setRejectNotes("");
              }}
              className="border-amber-200"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={actionLoading}
            >
              {actionLoading ? "Rejecting..." : "Reject Withdrawal"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
