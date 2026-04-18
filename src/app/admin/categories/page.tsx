"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  Tags,
  Plus,
  Pencil,
  Trash2,
  Image as ImageIcon,
  GripVertical,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  isActive: boolean;
  createdAt: string;
  _count?: {
    products: number;
  };
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function AdminCategoriesPage() {
  useAuth();
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryRecord | null>(
    null
  );
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryRecord | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Form state
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formImage, setFormImage] = useState("");

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/categories?all=true");
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories || data);
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const openAddDialog = () => {
    setEditingCategory(null);
    setFormName("");
    setFormDescription("");
    setFormImage("");
    setDialogOpen(true);
  };

  const openEditDialog = (category: CategoryRecord) => {
    setEditingCategory(category);
    setFormName(category.name);
    setFormDescription(category.description || "");
    setFormImage(category.image || "");
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formName.trim()) {
      toast.error("Category name is required");
      return;
    }

    setActionLoading(true);
    try {
      if (editingCategory) {
        // Update existing category
        const res = await fetch(`/api/categories/${editingCategory.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formName.trim(),
            description: formDescription.trim() || null,
            image: formImage.trim() || null,
          }),
        });
        if (res.ok) {
          toast.success("Category updated successfully");
          setDialogOpen(false);
          fetchCategories();
        } else {
          const err = await res.json().catch(() => ({}));
          toast.error(err.error || "Failed to update category");
        }
      } else {
        // Create new category
        const res = await fetch("/api/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formName.trim(),
            description: formDescription.trim() || null,
            image: formImage.trim() || null,
          }),
        });
        if (res.ok) {
          toast.success("Category created successfully");
          setDialogOpen(false);
          fetchCategories();
        } else {
          const err = await res.json().catch(() => ({}));
          toast.error(err.error || "Failed to create category");
        }
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedCategory) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/categories/${selectedCategory.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Category deleted successfully");
        setDeleteDialogOpen(false);
        setSelectedCategory(null);
        fetchCategories();
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || "Failed to delete category");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setActionLoading(false);
    }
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
          <h1 className="text-2xl font-bold text-amber-900">
            Category Management
          </h1>
          <p className="text-amber-600">
            Organize products with categories
          </p>
        </div>
        <Button
          onClick={openAddDialog}
          className="bg-amber-700 hover:bg-amber-800 text-white"
        >
          <Plus className="size-4 mr-2" />
          Add Category
        </Button>
      </motion.div>

      {/* Categories Grid */}
      {categories.length === 0 ? (
        <motion.div variants={itemVariants}>
          <EmptyState
            icon={Tags}
            title="No Categories"
            description="Create your first category to organize products on the platform."
            actionLabel="Add Category"
            onAction={openAddDialog}
          />
        </motion.div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.map((category, index) => (
            <motion.div
              key={category.id}
              variants={itemVariants}
              custom={index}
            >
              <Card className="border-amber-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden group">
                {/* Category Image */}
                <div className="aspect-video bg-amber-50 relative overflow-hidden">
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      className="size-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="size-full flex items-center justify-center">
                      <ImageIcon className="size-12 text-amber-200" />
                    </div>
                  )}
                  {/* Overlay actions */}
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      size="icon"
                      variant="secondary"
                      className="size-8 bg-white/90 hover:bg-white shadow-sm"
                      onClick={() => openEditDialog(category)}
                    >
                      <Pencil className="size-3.5 text-amber-700" />
                    </Button>
                    <Button
                      size="icon"
                      variant="secondary"
                      className="size-8 bg-white/90 hover:bg-white shadow-sm"
                      onClick={() => {
                        setSelectedCategory(category);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="size-3.5 text-red-600" />
                    </Button>
                  </div>
                  {!category.isActive && (
                    <div className="absolute top-2 left-2">
                      <Badge
                        variant="outline"
                        className="bg-gray-100/90 text-gray-700 border-gray-200"
                      >
                        Inactive
                      </Badge>
                    </div>
                  )}
                </div>

                {/* Category Info */}
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-amber-900 truncate">
                        {category.name}
                      </h3>
                      {category.description && (
                        <p className="text-sm text-amber-600 mt-0.5 line-clamp-2">
                          {category.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <Badge
                      variant="outline"
                      className="bg-amber-50 text-amber-700 border-amber-200"
                    >
                      {category._count?.products ?? 0} products
                    </Badge>
                    <div className="flex items-center gap-1 text-xs text-amber-500">
                      <GripVertical className="size-3" />
                      #{index + 1}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-amber-900">
              {editingCategory ? "Edit Category" : "Add Category"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-amber-800">Name *</Label>
              <Input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="e.g., Silk Sarees"
                className="mt-1.5 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
              />
            </div>
            <div>
              <Label className="text-amber-800">Description</Label>
              <Textarea
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Brief description of the category..."
                className="mt-1.5 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                rows={3}
              />
            </div>
            <div>
              <Label className="text-amber-800">Image URL</Label>
              <Input
                value={formImage}
                onChange={(e) => setFormImage(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="mt-1.5 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
              />
              {formImage && (
                <div className="mt-2 aspect-video w-full max-w-xs rounded-lg border border-amber-100 overflow-hidden bg-amber-50">
                  <img
                    src={formImage}
                    alt="Preview"
                    className="size-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                </div>
              )}
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              className="border-amber-200"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={actionLoading || !formName.trim()}
              className="bg-amber-700 hover:bg-amber-800 text-white"
            >
              {actionLoading
                ? "Saving..."
                : editingCategory
                ? "Update Category"
                : "Create Category"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-amber-900">
              Delete Category
            </DialogTitle>
            <DialogDescription className="text-amber-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-amber-800">
                {selectedCategory?.name}
              </span>
              ?{" "}
              {(selectedCategory?._count?.products ?? 0) > 0
                ? `This category has ${selectedCategory?._count?.products} products associated with it.`
                : "This action cannot be undone."}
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
              {actionLoading ? "Deleting..." : "Delete Category"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
