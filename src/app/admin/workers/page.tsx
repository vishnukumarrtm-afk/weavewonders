"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  Users,
  Search,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Ban,
  Eye,
  Filter,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { getInitials, formatPrice } from "@/lib/helpers";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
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

interface WorkerRecord {
  id: string;
  userId: string;
  isSuspended: boolean;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    avatar: string | null;
  };
  store: {
    id: string;
    name: string;
    status: string;
    rating: number;
    _count?: {
      products: number;
      orders: number;
    };
    totalSales?: number;
  } | null;
}

const storeStatusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
  APPROVED: "bg-green-100 text-green-800 border-green-200",
  REJECTED: "bg-red-100 text-red-800 border-red-200",
  SUSPENDED: "bg-gray-100 text-gray-800 border-gray-200",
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

export default function AdminWorkersPage() {
  useAuth();
  const [workers, setWorkers] = useState<WorkerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [actionLoading, setActionLoading] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    description: string;
    action: () => void;
  }>({ open: false, title: "", description: "", action: () => {} });

  const fetchWorkers = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/workers");
      if (res.ok) {
        const data = await res.json();
        setWorkers(data.workers || data);
      }
    } catch (error) {
      console.error("Failed to fetch workers:", error);
      toast.error("Failed to load workers");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWorkers();
  }, [fetchWorkers]);

  const handleStoreAction = async (
    storeId: string,
    status: string,
    workerName: string
  ) => {
    setActionLoading(true);
    try {
      const res = await fetch("/api/admin/stores", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeId, status }),
      });
      if (res.ok) {
        toast.success(
          `Store ${status.toLowerCase()} successfully for ${workerName}`
        );
        fetchWorkers();
      } else {
        toast.error("Failed to update store status");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSuspendWorker = async (worker: WorkerRecord) => {
    setActionLoading(true);
    try {
      const res = await fetch("/api/admin/workers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workerId: worker.id,
          isSuspended: !worker.isSuspended,
        }),
      });
      if (res.ok) {
        toast.success(
          worker.isSuspended
            ? `${worker.user.name} has been unsuspended`
            : `${worker.user.name} has been suspended`
        );
        fetchWorkers();
      } else {
        toast.error("Failed to update worker status");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setActionLoading(false);
    }
  };

  const pendingWorkers = workers.filter(
    (w) => w.store?.status === "PENDING"
  );

  const filteredWorkers = workers.filter((w) => {
    const matchSearch =
      w.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (w.store?.name || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus =
      statusFilter === "ALL" || w.store?.status === statusFilter;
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
          <h1 className="text-2xl font-bold text-amber-900">Worker Management</h1>
          <p className="text-amber-600">
            Manage workers and their store approvals
          </p>
        </div>
        <Badge variant="outline" className="border-amber-200 text-amber-700">
          {workers.length} total workers
        </Badge>
      </motion.div>

      {/* Pending Approvals */}
      {pendingWorkers.length > 0 && (
        <motion.div variants={itemVariants}>
          <Card className="border-yellow-200 bg-yellow-50/50 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-semibold text-yellow-800 flex items-center gap-2">
                <AlertCircle className="size-5" />
                Pending Store Approvals ({pendingWorkers.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pendingWorkers.map((w) => (
                  <div
                    key={w.id}
                    className="flex items-center justify-between rounded-lg border border-yellow-200 bg-white p-4"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="size-10">
                        {w.user.avatar && (
                          <AvatarImage src={w.user.avatar} alt={w.user.name} />
                        )}
                        <AvatarFallback className="bg-yellow-100 text-yellow-800 text-sm font-medium">
                          {getInitials(w.user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-amber-900">
                          {w.user.name}
                        </p>
                        <p className="text-sm text-amber-600">
                          Store: {w.store?.name || "N/A"} &middot; {w.user.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="bg-green-600 hover:bg-green-700 text-white"
                        onClick={() => {
                          if (w.store) {
                            setConfirmDialog({
                              open: true,
                              title: "Approve Store",
                              description: `Are you sure you want to approve "${w.store.name}" by ${w.user.name}?`,
                              action: () => {
                                handleStoreAction(
                                  w.store!.id,
                                  "APPROVED",
                                  w.user.name
                                );
                                setConfirmDialog((prev) => ({
                                  ...prev,
                                  open: false,
                                }));
                              },
                            });
                          }
                        }}
                        disabled={actionLoading}
                      >
                        <CheckCircle className="size-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          if (w.store) {
                            setConfirmDialog({
                              open: true,
                              title: "Reject Store",
                              description: `Are you sure you want to reject "${w.store.name}" by ${w.user.name}?`,
                              action: () => {
                                handleStoreAction(
                                  w.store!.id,
                                  "REJECTED",
                                  w.user.name
                                );
                                setConfirmDialog((prev) => ({
                                  ...prev,
                                  open: false,
                                }));
                              },
                            });
                          }
                        }}
                        disabled={actionLoading}
                      >
                        <XCircle className="size-4 mr-1" />
                        Reject
                      </Button>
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
                  placeholder="Search by name, email, or store..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-44 border-amber-200">
                  <Filter className="mr-2 size-4 text-amber-500" />
                  <SelectValue placeholder="Store Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="APPROVED">Approved</SelectItem>
                  <SelectItem value="REJECTED">Rejected</SelectItem>
                  <SelectItem value="SUSPENDED">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Workers Table */}
      <motion.div variants={itemVariants}>
        {filteredWorkers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No Workers Found"
            description={
              searchQuery || statusFilter !== "ALL"
                ? "No workers match your current filters."
                : "No workers have registered yet."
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
                      <TableHead className="text-amber-700">Email</TableHead>
                      <TableHead className="text-amber-700">Store</TableHead>
                      <TableHead className="text-amber-700">Store Status</TableHead>
                      <TableHead className="text-amber-700 text-center">Products</TableHead>
                      <TableHead className="text-amber-700 text-right">Sales</TableHead>
                      <TableHead className="text-amber-700">Joined</TableHead>
                      <TableHead className="text-amber-700 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredWorkers.map((w) => (
                      <TableRow
                        key={w.id}
                        className="border-amber-50 hover:bg-amber-50/50"
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="size-9">
                              {w.user.avatar && (
                                <AvatarImage
                                  src={w.user.avatar}
                                  alt={w.user.name}
                                />
                              )}
                              <AvatarFallback className="bg-amber-100 text-amber-800 text-xs font-medium">
                                {getInitials(w.user.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-amber-900 text-sm">
                                {w.user.name}
                              </p>
                              {w.isSuspended && (
                                <Badge
                                  variant="outline"
                                  className="bg-red-100 text-red-700 border-red-200 text-xs"
                                >
                                  Suspended
                                </Badge>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-amber-700 text-sm">
                          {w.user.email}
                        </TableCell>
                        <TableCell className="text-amber-700 text-sm">
                          {w.store?.name || (
                            <span className="text-amber-400 italic">No store</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {w.store ? (
                            <Badge
                              variant="outline"
                              className={
                                storeStatusColors[w.store.status] ||
                                "bg-gray-100 text-gray-800"
                              }
                            >
                              {w.store.status}
                            </Badge>
                          ) : (
                            <span className="text-amber-400 text-sm">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-center text-amber-700">
                          {w.store?._count?.products ?? 0}
                        </TableCell>
                        <TableCell className="text-right font-medium text-amber-900">
                          {formatPrice(w.store?.totalSales ?? 0)}
                        </TableCell>
                        <TableCell className="text-amber-600 text-sm">
                          {new Date(w.createdAt).toLocaleDateString("en-IN", {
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
                              <DropdownMenuItem className="gap-2">
                                <Eye className="size-4" />
                                View Products
                              </DropdownMenuItem>
                              {w.store &&
                                w.store.status === "PENDING" && (
                                  <>
                                    <DropdownMenuItem
                                      className="gap-2 text-green-600"
                                      onClick={() =>
                                        handleStoreAction(
                                          w.store!.id,
                                          "APPROVED",
                                          w.user.name
                                        )
                                      }
                                      disabled={actionLoading}
                                    >
                                      <CheckCircle className="size-4" />
                                      Approve Store
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      className="gap-2 text-red-600"
                                      onClick={() =>
                                        handleStoreAction(
                                          w.store!.id,
                                          "REJECTED",
                                          w.user.name
                                        )
                                      }
                                      disabled={actionLoading}
                                    >
                                      <XCircle className="size-4" />
                                      Reject Store
                                    </DropdownMenuItem>
                                  </>
                                )}
                              {w.store &&
                                w.store.status === "APPROVED" && (
                                  <DropdownMenuItem
                                    className="gap-2 text-orange-600"
                                    onClick={() =>
                                      handleStoreAction(
                                        w.store!.id,
                                        "SUSPENDED",
                                        w.user.name
                                      )
                                    }
                                    disabled={actionLoading}
                                  >
                                    <Ban className="size-4" />
                                    Suspend Store
                                  </DropdownMenuItem>
                                )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="gap-2"
                                onClick={() => handleSuspendWorker(w)}
                                disabled={actionLoading}
                              >
                                <Ban className="size-4" />
                                {w.isSuspended
                                  ? "Unsuspend Worker"
                                  : "Suspend Worker"}
                              </DropdownMenuItem>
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

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmDialog.open}
        onOpenChange={(open) =>
          setConfirmDialog((prev) => ({ ...prev, open }))
        }
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-amber-900">
              {confirmDialog.title}
            </DialogTitle>
            <DialogDescription className="text-amber-600">
              {confirmDialog.description}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() =>
                setConfirmDialog((prev) => ({ ...prev, open: false }))
              }
              className="border-amber-200"
            >
              Cancel
            </Button>
            <Button
              className="bg-amber-700 hover:bg-amber-800 text-white"
              onClick={confirmDialog.action}
              disabled={actionLoading}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
