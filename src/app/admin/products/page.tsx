"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  Box,
  Search,
  MoreHorizontal,
  Eye,
  Flag,
  Trash2,
  Filter,
  AlertTriangle,
} from "lucide-react";
import { formatPrice, getProductImage } from "@/lib/helpers";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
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

interface ProductRecord {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  comparePrice: number | null;
  stock: number;
  images: string[];
  rating: number;
  totalSold: number;
  isActive: boolean;
  isFeatured: boolean;
  isFlagged: boolean;
  createdAt: string;
  store: {
    id: string;
    name: string;
  };
  category: {
    id: string;
    name: string;
  };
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

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductRecord | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [viewProduct, setViewProduct] = useState<ProductRecord | null>(null);
  const [viewOpen, setViewOpen] = useState(false);

  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/products?limit=50&all=true");
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || data);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/categories");
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories || data);
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts, fetchCategories]);

  const handleFlag = async (product: ProductRecord) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFlagged: !product.isFlagged }),
      });
      if (res.ok) {
        toast.success(
          product.isFlagged
            ? `${product.name} has been unflagged`
            : `${product.name} has been flagged`
        );
        fetchProducts();
      } else {
        toast.error("Failed to update product");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedProduct) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/products/${selectedProduct.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success(`${selectedProduct.name} has been deleted`);
        setDeleteDialogOpen(false);
        setSelectedProduct(null);
        fetchProducts();
      } else {
        toast.error("Failed to delete product");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setActionLoading(false);
    }
  };

  const flaggedProducts = products.filter((p) => p.isFlagged);

  const filteredProducts = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.store.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchCategory =
      categoryFilter === "ALL" || p.category.id === categoryFilter;
    const matchFlagged = !flaggedOnly || p.isFlagged;
    return matchSearch && matchCategory && matchFlagged;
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
            Product Management
          </h1>
          <p className="text-amber-600">
            Manage all products across all stores
          </p>
        </div>
        <div className="flex items-center gap-2">
          {flaggedProducts.length > 0 && (
            <Badge variant="outline" className="border-red-200 text-red-700">
              <AlertTriangle className="size-3 mr-1" />
              {flaggedProducts.length} flagged
            </Badge>
          )}
          <Badge variant="outline" className="border-amber-200 text-amber-700">
            {products.length} products
          </Badge>
        </div>
      </motion.div>

      {/* Flagged Products Alert */}
      {flaggedProducts.length > 0 && !flaggedOnly && (
        <motion.div variants={itemVariants}>
          <Card className="border-red-200 bg-red-50/50 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="size-5 text-red-600" />
                  <div>
                    <p className="font-medium text-red-800">
                      {flaggedProducts.length} Flagged Product
                      {flaggedProducts.length > 1 ? "s" : ""}
                    </p>
                    <p className="text-sm text-red-600">
                      These products require your review
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-red-200 text-red-700 hover:bg-red-100"
                  onClick={() => setFlaggedOnly(true)}
                >
                  View Flagged
                </Button>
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
                  placeholder="Search by product name or store..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                />
              </div>
              <div className="flex gap-3">
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-44 border-amber-200">
                    <Filter className="mr-2 size-4 text-amber-500" />
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Categories</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {flaggedOnly && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-amber-200 text-amber-700"
                    onClick={() => setFlaggedOnly(false)}
                  >
                    Show All
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Products Table */}
      <motion.div variants={itemVariants}>
        {filteredProducts.length === 0 ? (
          <EmptyState
            icon={Box}
            title="No Products Found"
            description={
              searchQuery || categoryFilter !== "ALL" || flaggedOnly
                ? "No products match your current filters."
                : "No products have been listed yet."
            }
          />
        ) : (
          <Card className="border-amber-100 shadow-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-amber-100 hover:bg-transparent">
                      <TableHead className="text-amber-700">Product</TableHead>
                      <TableHead className="text-amber-700">Store</TableHead>
                      <TableHead className="text-amber-700">Category</TableHead>
                      <TableHead className="text-amber-700 text-right">Price</TableHead>
                      <TableHead className="text-amber-700 text-center">Stock</TableHead>
                      <TableHead className="text-amber-700">Status</TableHead>
                      <TableHead className="text-amber-700 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProducts.map((p) => (
                      <TableRow
                        key={p.id}
                        className={`border-amber-50 hover:bg-amber-50/50 ${
                          p.isFlagged ? "bg-red-50/30" : ""
                        }`}
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="size-10 rounded-lg border border-amber-100 overflow-hidden bg-amber-50 flex items-center justify-center shrink-0">
                              <img
                                src={getProductImage(p.images)}
                                alt={p.name}
                                className="size-full object-cover"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-amber-900 text-sm truncate max-w-48">
                                {p.name}
                              </p>
                              <div className="flex items-center gap-1">
                                {p.isFlagged && (
                                  <Badge
                                    variant="outline"
                                    className="bg-red-100 text-red-700 border-red-200 text-xs"
                                  >
                                    <Flag className="size-3 mr-0.5" />
                                    Flagged
                                  </Badge>
                                )}
                                {p.isFeatured && (
                                  <Badge
                                    variant="outline"
                                    className="bg-purple-100 text-purple-700 border-purple-200 text-xs"
                                  >
                                    Featured
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-amber-700 text-sm">
                          {p.store.name}
                        </TableCell>
                        <TableCell className="text-amber-700 text-sm">
                          {p.category.name}
                        </TableCell>
                        <TableCell className="text-right font-medium text-amber-900">
                          {formatPrice(p.price)}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge
                            variant="outline"
                            className={
                              p.stock > 10
                                ? "bg-green-100 text-green-800 border-green-200"
                                : p.stock > 0
                                ? "bg-yellow-100 text-yellow-800 border-yellow-200"
                                : "bg-red-100 text-red-800 border-red-200"
                            }
                          >
                            {p.stock}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              p.isActive
                                ? "bg-green-100 text-green-800 border-green-200"
                                : "bg-gray-100 text-gray-800 border-gray-200"
                            }
                          >
                            {p.isActive ? "Active" : "Inactive"}
                          </Badge>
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
                                  setViewProduct(p);
                                  setViewOpen(true);
                                }}
                              >
                                <Eye className="size-4" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="gap-2"
                                onClick={() => handleFlag(p)}
                                disabled={actionLoading}
                              >
                                <Flag className="size-4" />
                                {p.isFlagged ? "Unflag" : "Flag"} Product
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="gap-2 text-red-600 focus:text-red-600"
                                onClick={() => {
                                  setSelectedProduct(p);
                                  setDeleteDialogOpen(true);
                                }}
                              >
                                <Trash2 className="size-4" />
                                Delete Product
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

      {/* View Product Dialog */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-amber-900">Product Details</DialogTitle>
          </DialogHeader>
          {viewProduct && (
            <div className="space-y-4">
              <div className="aspect-video rounded-lg overflow-hidden bg-amber-50 border border-amber-100">
                <img
                  src={getProductImage(viewProduct.images)}
                  alt={viewProduct.name}
                  className="size-full object-cover"
                />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-amber-900">
                  {viewProduct.name}
                </h3>
                <p className="text-sm text-amber-600">
                  {viewProduct.store.name} &middot; {viewProduct.category.name}
                </p>
              </div>
              {viewProduct.description && (
                <p className="text-sm text-amber-700">
                  {viewProduct.description}
                </p>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-amber-500">Price</p>
                  <p className="font-semibold text-amber-900">
                    {formatPrice(viewProduct.price)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-amber-500">Stock</p>
                  <p className="font-semibold text-amber-900">
                    {viewProduct.stock} units
                  </p>
                </div>
                <div>
                  <p className="text-xs text-amber-500">Total Sold</p>
                  <p className="font-semibold text-amber-900">
                    {viewProduct.totalSold}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-amber-500">Rating</p>
                  <p className="font-semibold text-amber-900">
                    {viewProduct.rating.toFixed(1)} / 5
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                {viewProduct.isFlagged && (
                  <Badge variant="outline" className="bg-red-100 text-red-700 border-red-200">
                    Flagged
                  </Badge>
                )}
                {viewProduct.isFeatured && (
                  <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-200">
                    Featured
                  </Badge>
                )}
                <Badge
                  variant="outline"
                  className={
                    viewProduct.isActive
                      ? "bg-green-100 text-green-800 border-green-200"
                      : "bg-gray-100 text-gray-800 border-gray-200"
                  }
                >
                  {viewProduct.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-amber-900">Delete Product</DialogTitle>
            <DialogDescription className="text-amber-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-amber-800">
                {selectedProduct?.name}
              </span>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              className="border-amber-200"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={actionLoading}
            >
              {actionLoading ? "Deleting..." : "Delete Product"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
