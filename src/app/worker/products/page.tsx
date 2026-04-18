"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Package,
  Eye,
  EyeOff,
  X,
  Save,
  Store,
  Filter,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { formatPrice, getProductImage } from "@/lib/helpers";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  comparePrice: number | null;
  stock: number;
  sku: string;
  images: string[];
  isActive: boolean;
  isFeatured: boolean;
  totalSold: number;
  rating: number;
  category: {
    id: string;
    name: string;
  };
  createdAt: string;
}

interface ProductFormData {
  name: string;
  categoryId: string;
  price: string;
  comparePrice: string;
  stock: string;
  sku: string;
  description: string;
  images: string[];
  imageInput: string;
}

const emptyForm: ProductFormData = {
  name: "",
  categoryId: "",
  price: "",
  comparePrice: "",
  stock: "",
  sku: "",
  description: "",
  images: [],
  imageInput: "",
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function WorkerProductsPage() {
  const { user } = useAuth();
  const [storeId, setStoreId] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductFormData>(emptyForm);
  const [noStore, setNoStore] = useState(false);

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      const meRes = await fetch(`/api/auth/me?uid=${user.firebaseUid}`);
      if (!meRes.ok) return;
      const meData = await meRes.json();
      const store = meData.data?.worker?.store;
      if (!store) {
        setNoStore(true);
        setLoading(false);
        return;
      }
      setStoreId(store.id);

      const [productsRes, categoriesRes] = await Promise.all([
        fetch(`/api/products?storeId=${store.id}&all=true`),
        fetch("/api/categories"),
      ]);

      if (productsRes.ok) {
        const productsData = await productsRes.json();
        setProducts(productsData.products || productsData || []);
      }
      if (categoriesRes.ok) {
        const categoriesData = await categoriesRes.json();
        setCategories(categoriesData.categories || categoriesData || []);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormData(emptyForm);
    setDialogOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      categoryId: product.category.id,
      price: product.price.toString(),
      comparePrice: product.comparePrice?.toString() || "",
      stock: product.stock.toString(),
      sku: product.sku || "",
      description: product.description || "",
      images: product.images || [],
      imageInput: "",
    });
    setDialogOpen(true);
  };

  const handleAddImage = () => {
    const url = formData.imageInput.trim();
    if (!url) return;
    if (formData.images.includes(url)) {
      toast.error("Image URL already added");
      return;
    }
    setFormData({
      ...formData,
      images: [...formData.images, url],
      imageInput: "",
    });
  };

  const handleRemoveImage = (index: number) => {
    setFormData({
      ...formData,
      images: formData.images.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeId) return;
    if (!formData.name.trim()) {
      toast.error("Product name is required");
      return;
    }
    if (!formData.categoryId) {
      toast.error("Please select a category");
      return;
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      toast.error("Please enter a valid price");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        storeId,
        name: formData.name,
        categoryId: formData.categoryId,
        price: parseFloat(formData.price),
        comparePrice: formData.comparePrice
          ? parseFloat(formData.comparePrice)
          : null,
        stock: parseInt(formData.stock) || 0,
        sku: formData.sku || null,
        description: formData.description,
        images: formData.images,
      };

      let res: Response;
      if (editingProduct) {
        res = await fetch(`/api/products/${editingProduct.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      if (res.ok) {
        toast.success(
          editingProduct
            ? "Product updated successfully!"
            : "Product created successfully!"
        );
        setDialogOpen(false);
        setFormData(emptyForm);
        setEditingProduct(null);
        await fetchData();
      } else {
        const errorData = await res.json();
        toast.error(errorData.error || "Failed to save product");
      }
    } catch (error) {
      console.error("Failed to save product:", error);
      toast.error("Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!productToDelete) return;
    try {
      const res = await fetch(`/api/products/${productToDelete.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Product deleted");
        setDeleteDialogOpen(false);
        setProductToDelete(null);
        await fetchData();
      } else {
        toast.error("Failed to delete product");
      }
    } catch {
      toast.error("Failed to delete product");
    }
  };

  const handleToggleActive = async (product: Product) => {
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !product.isActive }),
      });
      if (res.ok) {
        toast.success(
          product.isActive ? "Product deactivated" : "Product activated"
        );
        await fetchData();
      } else {
        toast.error("Failed to update product status");
      }
    } catch {
      toast.error("Failed to update product status");
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (noStore) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-amber-900">Products</h1>
        <EmptyState
          icon={Store}
          title="Create Your Store First"
          description="You need to set up your store before you can add products."
          actionLabel="Go to Store Setup"
          actionHref="/worker/store"
        />
      </div>
    );
  }

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      filterCategory === "all" || p.category.id === filterCategory;
    return matchesSearch && matchesCategory;
  });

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
          <h1 className="text-2xl font-bold text-amber-900">Products</h1>
          <p className="text-amber-600">
            Manage your handloom products ({products.length} total)
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="bg-amber-700 text-white hover:bg-amber-800 gap-2"
        >
          <Plus className="size-4" />
          Add New Product
        </Button>
      </motion.div>

      {/* Search & Filter */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardContent className="p-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-amber-400" />
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="size-4 text-amber-500" />
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-48 border-amber-200">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Products Table */}
      <motion.div variants={itemVariants}>
        {filteredProducts.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No Products Found"
            description={
              searchQuery || filterCategory !== "all"
                ? "No products match your search criteria. Try adjusting your filters."
                : "Start by adding your first handloom product."
            }
            actionLabel={!searchQuery && filterCategory === "all" ? "Add Product" : undefined}
            onAction={!searchQuery && filterCategory === "all" ? handleOpenCreate : undefined}
          />
        ) : (
          <Card className="border-amber-100 shadow-sm">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-amber-100 hover:bg-transparent">
                      <TableHead className="text-amber-700 w-16">Image</TableHead>
                      <TableHead className="text-amber-700">Name</TableHead>
                      <TableHead className="text-amber-700 hidden md:table-cell">Category</TableHead>
                      <TableHead className="text-amber-700 text-right">Price</TableHead>
                      <TableHead className="text-amber-700 text-center hidden sm:table-cell">Stock</TableHead>
                      <TableHead className="text-amber-700 text-center">Status</TableHead>
                      <TableHead className="text-amber-700 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProducts.map((product) => (
                      <TableRow
                        key={product.id}
                        className="border-amber-50 hover:bg-amber-50/50"
                      >
                        <TableCell>
                          <div className="size-12 rounded-lg border border-amber-100 overflow-hidden bg-amber-50">
                            <img
                              src={getProductImage(product.images)}
                              alt={product.name}
                              className="size-full object-cover"
                            />
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium text-amber-900 line-clamp-1">
                              {product.name}
                            </p>
                            {product.sku && (
                              <p className="text-xs text-amber-500">
                                SKU: {product.sku}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-amber-600">
                          {product.category.name}
                        </TableCell>
                        <TableCell className="text-right">
                          <div>
                            <p className="font-medium text-amber-900">
                              {formatPrice(product.price)}
                            </p>
                            {product.comparePrice && (
                              <p className="text-xs text-amber-400 line-through">
                                {formatPrice(product.comparePrice)}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-center hidden sm:table-cell">
                          <Badge
                            variant="outline"
                            className={
                              product.stock > 10
                                ? "bg-green-50 text-green-700 border-green-200"
                                : product.stock > 0
                                ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                                : "bg-red-50 text-red-700 border-red-200"
                            }
                          >
                            {product.stock}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge
                            variant="outline"
                            className={
                              product.isActive
                                ? "bg-green-50 text-green-700 border-green-200"
                                : "bg-gray-50 text-gray-600 border-gray-200"
                            }
                          >
                            {product.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleToggleActive(product)}
                              className="size-8 text-amber-600 hover:text-amber-800 hover:bg-amber-50"
                              title={
                                product.isActive ? "Deactivate" : "Activate"
                              }
                            >
                              {product.isActive ? (
                                <EyeOff className="size-4" />
                              ) : (
                                <Eye className="size-4" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenEdit(product)}
                              className="size-8 text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                              title="Edit"
                            >
                              <Edit className="size-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setProductToDelete(product);
                                setDeleteDialogOpen(true);
                              }}
                              className="size-8 text-red-600 hover:text-red-800 hover:bg-red-50"
                              title="Delete"
                            >
                              <Trash2 className="size-4" />
                            </Button>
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

      {/* Create/Edit Product Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-amber-900">
              {editingProduct ? "Edit Product" : "Add New Product"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label className="text-amber-800">
                  Product Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="e.g., Handloom Silk Saree - Gold Border"
                  className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label className="text-amber-800">
                  Category <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.categoryId}
                  onValueChange={(v) =>
                    setFormData({ ...formData, categoryId: v })
                  }
                >
                  <SelectTrigger className="border-amber-200">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-amber-800">SKU</Label>
                <Input
                  value={formData.sku}
                  onChange={(e) =>
                    setFormData({ ...formData, sku: e.target.value })
                  }
                  placeholder="e.g., KM-GB-001"
                  className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-amber-800">
                  Price (₹) <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  placeholder="0.00"
                  className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label className="text-amber-800">Compare Price (₹)</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.comparePrice}
                  onChange={(e) =>
                    setFormData({ ...formData, comparePrice: e.target.value })
                  }
                  placeholder="Original price"
                  className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-amber-800">Stock</Label>
                <Input
                  type="number"
                  min="0"
                  value={formData.stock}
                  onChange={(e) =>
                    setFormData({ ...formData, stock: e.target.value })
                  }
                  placeholder="0"
                  className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-amber-800">Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Describe your product in detail - material, dimensions, care instructions..."
                rows={4}
                className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
              />
            </div>

            {/* Images Section */}
            <div className="space-y-3">
              <Label className="text-amber-800">Product Images</Label>
              <div className="flex gap-2">
                <Input
                  value={formData.imageInput}
                  onChange={(e) =>
                    setFormData({ ...formData, imageInput: e.target.value })
                  }
                  placeholder="Paste image URL and click Add"
                  className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddImage();
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAddImage}
                  className="shrink-0 border-amber-200 text-amber-700 hover:bg-amber-50"
                >
                  <Plus className="size-4" />
                  Add
                </Button>
              </div>
              {formData.images.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.images.map((img, i) => (
                    <div
                      key={i}
                      className="group relative size-20 rounded-lg border border-amber-200 overflow-hidden"
                    >
                      <img
                        src={img}
                        alt={`Product ${i + 1}`}
                        className="size-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(i)}
                        className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <X className="size-4 text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="border-amber-200 text-amber-700"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-amber-700 text-white hover:bg-amber-800"
              >
                {saving ? (
                  <>
                    <LoadingSpinner size="sm" label="" className="mr-2" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-1 size-4" />
                    {editingProduct ? "Update Product" : "Create Product"}
                  </>
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-amber-900">Delete Product</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-amber-700">
            Are you sure you want to delete{" "}
            <span className="font-semibold">{productToDelete?.name}</span>?
            This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              className="border-amber-200 text-amber-700"
            >
              Cancel
            </Button>
            <Button
              onClick={handleDelete}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              <Trash2 className="mr-1 size-4" />
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
