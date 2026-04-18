"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  Store,
  Search,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Ban,
  Eye,
  Filter,
  Star,
  MapPin,
  Box,
  ClipboardList,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { getInitials } from "@/lib/helpers";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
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
} from "@/components/ui/dialog";

interface StoreRecord {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  banner: string | null;
  logo: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  rating: number;
  totalRatings: number;
  isOpen: boolean;
  status: string;
  followers: number;
  createdAt: string;
  worker: {
    id: string;
    user: {
      id: string;
      name: string;
      email: string;
      avatar: string | null;
    };
  };
  _count?: {
    products: number;
    orders: number;
  };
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

export default function AdminStoresPage() {
  useAuth();
  const [stores, setStores] = useState<StoreRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [actionLoading, setActionLoading] = useState(false);
  const [detailsDialog, setDetailsDialog] = useState(false);
  const [selectedStore, setSelectedStore] = useState<StoreRecord | null>(null);

  const fetchStores = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/stores");
      if (res.ok) {
        const data = await res.json();
        setStores(data.stores || data);
      }
    } catch (error) {
      console.error("Failed to fetch stores:", error);
      toast.error("Failed to load stores");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleStatusUpdate = async (storeId: string, status: string) => {
    setActionLoading(true);
    try {
      const res = await fetch("/api/admin/stores", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeId, status }),
      });
      if (res.ok) {
        toast.success(`Store ${status.toLowerCase()} successfully`);
        fetchStores();
      } else {
        toast.error("Failed to update store status");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setActionLoading(false);
    }
  };

  const filteredStores = stores.filter((s) => {
    const matchSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.worker.user.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus =
      statusFilter === "ALL" || s.status === statusFilter;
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
          <h1 className="text-2xl font-bold text-amber-900">Store Management</h1>
          <p className="text-amber-600">
            Manage all stores on the platform
          </p>
        </div>
        <Badge variant="outline" className="border-amber-200 text-amber-700">
          {stores.length} total stores
        </Badge>
      </motion.div>

      {/* Filters */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardContent className="p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-amber-400" />
                <Input
                  placeholder="Search by store name or owner..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-44 border-amber-200">
                  <Filter className="mr-2 size-4 text-amber-500" />
                  <SelectValue placeholder="Status" />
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

      {/* Stores Table */}
      <motion.div variants={itemVariants}>
        {filteredStores.length === 0 ? (
          <EmptyState
            icon={Store}
            title="No Stores Found"
            description={
              searchQuery || statusFilter !== "ALL"
                ? "No stores match your current filters."
                : "No stores have been created yet."
            }
          />
        ) : (
          <Card className="border-amber-100 shadow-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-amber-100 hover:bg-transparent">
                      <TableHead className="text-amber-700">Store</TableHead>
                      <TableHead className="text-amber-700">Owner</TableHead>
                      <TableHead className="text-amber-700 text-center">Rating</TableHead>
                      <TableHead className="text-amber-700 text-center">Products</TableHead>
                      <TableHead className="text-amber-700 text-center">Orders</TableHead>
                      <TableHead className="text-amber-700">Status</TableHead>
                      <TableHead className="text-amber-700">Created</TableHead>
                      <TableHead className="text-amber-700 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStores.map((s) => (
                      <TableRow
                        key={s.id}
                        className="border-amber-50 hover:bg-amber-50/50"
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="size-10 rounded-lg">
                              {s.logo && (
                                <AvatarImage src={s.logo} alt={s.name} />
                              )}
                              <AvatarFallback className="bg-amber-100 text-amber-800 text-xs font-medium rounded-lg">
                                {getInitials(s.name)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-amber-900 text-sm">
                                {s.name}
                              </p>
                              {s.isOpen ? (
                                <span className="text-xs text-green-600">Open</span>
                              ) : (
                                <span className="text-xs text-red-600">Closed</span>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-amber-700 text-sm">
                          {s.worker.user.name}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center gap-1">
                            <Star className="size-3.5 fill-amber-400 text-amber-400" />
                            <span className="text-sm text-amber-700">
                              {s.rating.toFixed(1)}
                            </span>
                            <span className="text-xs text-amber-400">
                              ({s.totalRatings})
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center text-amber-700">
                          {s._count?.products ?? 0}
                        </TableCell>
                        <TableCell className="text-center text-amber-700">
                          {s._count?.orders ?? 0}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              storeStatusColors[s.status] ||
                              "bg-gray-100 text-gray-800"
                            }
                          >
                            {s.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-amber-600 text-sm">
                          {new Date(s.createdAt).toLocaleDateString("en-IN", {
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
                                  setSelectedStore(s);
                                  setDetailsDialog(true);
                                }}
                              >
                                <Eye className="size-4" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              {s.status === "PENDING" && (
                                <>
                                  <DropdownMenuItem
                                    className="gap-2 text-green-600"
                                    onClick={() =>
                                      handleStatusUpdate(s.id, "APPROVED")
                                    }
                                    disabled={actionLoading}
                                  >
                                    <CheckCircle className="size-4" />
                                    Approve
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    className="gap-2 text-red-600"
                                    onClick={() =>
                                      handleStatusUpdate(s.id, "REJECTED")
                                    }
                                    disabled={actionLoading}
                                  >
                                    <XCircle className="size-4" />
                                    Reject
                                  </DropdownMenuItem>
                                </>
                              )}
                              {s.status === "APPROVED" && (
                                <DropdownMenuItem
                                  className="gap-2 text-orange-600"
                                  onClick={() =>
                                    handleStatusUpdate(s.id, "SUSPENDED")
                                  }
                                  disabled={actionLoading}
                                >
                                  <Ban className="size-4" />
                                  Suspend
                                </DropdownMenuItem>
                              )}
                              {(s.status === "REJECTED" ||
                                s.status === "SUSPENDED") && (
                                <DropdownMenuItem
                                  className="gap-2 text-green-600"
                                  onClick={() =>
                                    handleStatusUpdate(s.id, "APPROVED")
                                  }
                                  disabled={actionLoading}
                                >
                                  <CheckCircle className="size-4" />
                                  Approve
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

      {/* Store Details Dialog */}
      <Dialog open={detailsDialog} onOpenChange={setDetailsDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-amber-900">Store Details</DialogTitle>
          </DialogHeader>
          {selectedStore && (
            <div className="space-y-6">
              {/* Store Header */}
              <div className="flex items-start gap-4">
                <Avatar className="size-16 rounded-lg">
                  {selectedStore.logo && (
                    <AvatarImage
                      src={selectedStore.logo}
                      alt={selectedStore.name}
                    />
                  )}
                  <AvatarFallback className="bg-amber-100 text-amber-800 text-lg font-medium rounded-lg">
                    {getInitials(selectedStore.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-amber-900">
                    {selectedStore.name}
                  </h3>
                  <p className="text-sm text-amber-600">
                    by {selectedStore.worker.user.name}
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <Badge
                      variant="outline"
                      className={
                        storeStatusColors[selectedStore.status] ||
                        "bg-gray-100 text-gray-800"
                      }
                    >
                      {selectedStore.status}
                    </Badge>
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="size-3.5 fill-amber-400 text-amber-400" />
                      <span className="text-amber-700">
                        {selectedStore.rating.toFixed(1)} ({selectedStore.totalRatings} ratings)
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <Separator className="bg-amber-100" />

              {/* Store Info */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-amber-800">
                    Store Information
                  </h4>
                  {selectedStore.description && (
                    <p className="text-sm text-amber-600">
                      {selectedStore.description}
                    </p>
                  )}
                  {selectedStore.email && (
                    <p className="text-sm text-amber-600">
                      Email: {selectedStore.email}
                    </p>
                  )}
                  {selectedStore.phone && (
                    <p className="text-sm text-amber-600">
                      Phone: {selectedStore.phone}
                    </p>
                  )}
                  {selectedStore.address && (
                    <div className="flex items-start gap-2 text-sm text-amber-600">
                      <MapPin className="size-4 mt-0.5 shrink-0" />
                      {selectedStore.address}
                    </div>
                  )}
                </div>
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-amber-800">
                    Statistics
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-center">
                      <Box className="mx-auto size-5 text-amber-600" />
                      <p className="mt-1 text-lg font-bold text-amber-900">
                        {selectedStore._count?.products ?? 0}
                      </p>
                      <p className="text-xs text-amber-600">Products</p>
                    </div>
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-center">
                      <ClipboardList className="mx-auto size-5 text-amber-600" />
                      <p className="mt-1 text-lg font-bold text-amber-900">
                        {selectedStore._count?.orders ?? 0}
                      </p>
                      <p className="text-xs text-amber-600">Orders</p>
                    </div>
                  </div>
                  <p className="text-sm text-amber-600">
                    Followers: {selectedStore.followers}
                  </p>
                  <p className="text-sm text-amber-600">
                    Created:{" "}
                    {new Date(selectedStore.createdAt).toLocaleDateString(
                      "en-IN",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }
                    )}
                  </p>
                </div>
              </div>

              {/* Owner Info */}
              <Separator className="bg-amber-100" />
              <div>
                <h4 className="text-sm font-semibold text-amber-800 mb-3">
                  Owner Information
                </h4>
                <div className="flex items-center gap-3">
                  <Avatar className="size-10">
                    {selectedStore.worker.user.avatar && (
                      <AvatarImage
                        src={selectedStore.worker.user.avatar}
                        alt={selectedStore.worker.user.name}
                      />
                    )}
                    <AvatarFallback className="bg-amber-100 text-amber-800 text-sm font-medium">
                      {getInitials(selectedStore.worker.user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-amber-900">
                      {selectedStore.worker.user.name}
                    </p>
                    <p className="text-sm text-amber-600">
                      {selectedStore.worker.user.email}
                    </p>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                {selectedStore.status === "PENDING" && (
                  <>
                    <Button
                      className="bg-green-600 hover:bg-green-700 text-white flex-1"
                      onClick={() => {
                        handleStatusUpdate(selectedStore.id, "APPROVED");
                        setDetailsDialog(false);
                      }}
                      disabled={actionLoading}
                    >
                      <CheckCircle className="size-4 mr-2" />
                      Approve Store
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1"
                      onClick={() => {
                        handleStatusUpdate(selectedStore.id, "REJECTED");
                        setDetailsDialog(false);
                      }}
                      disabled={actionLoading}
                    >
                      <XCircle className="size-4 mr-2" />
                      Reject Store
                    </Button>
                  </>
                )}
                {selectedStore.status === "APPROVED" && (
                  <Button
                    variant="outline"
                    className="flex-1 border-orange-200 text-orange-700 hover:bg-orange-50"
                    onClick={() => {
                      handleStatusUpdate(selectedStore.id, "SUSPENDED");
                      setDetailsDialog(false);
                    }}
                    disabled={actionLoading}
                  >
                    <Ban className="size-4 mr-2" />
                    Suspend Store
                  </Button>
                )}
                {(selectedStore.status === "REJECTED" ||
                  selectedStore.status === "SUSPENDED") && (
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => {
                      handleStatusUpdate(selectedStore.id, "APPROVED");
                      setDetailsDialog(false);
                    }}
                    disabled={actionLoading}
                  >
                    <CheckCircle className="size-4 mr-2" />
                    Approve Store
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
