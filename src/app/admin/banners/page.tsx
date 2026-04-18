"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  Image as ImageIcon,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Star,
  Store,
  GripVertical,
  Sparkles,
  Megaphone,
  ShoppingBag,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { formatPrice, getInitials, getProductImage } from "@/lib/helpers";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";


interface BannerRecord {
  id: string;
  title: string;
  subtitle: string | null;
  image: string;
  link: string | null;
  type: string;
  isActive: boolean;
  position: number;
  createdAt: string;
}

interface ProductRecord {
  id: string;
  name: string;
  slug: string;
  price: number;
  images: string[];
  isFeatured: boolean;
  store: { id: string; name: string };
}

interface StoreRecord {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  rating: number;
  status: string;
  isFeatured?: boolean;
  _count?: { products: number };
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

export default function AdminBannersPage() {
  useAuth();
  const [banners, setBanners] = useState<BannerRecord[]>([]);
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [stores, setStores] = useState<StoreRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("hero");

  // Banner form state
  const [bannerDialogOpen, setBannerDialogOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<BannerRecord | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState<BannerRecord | null>(
    null
  );
  const [bannerForm, setBannerForm] = useState({
    title: "",
    subtitle: "",
    image: "",
    link: "",
    type: "hero",
    position: 0,
  });

  const fetchBanners = useCallback(async () => {
    try {
      const res = await fetch("/api/banners");
      if (res.ok) {
        const data = await res.json();
        setBanners(data.banners || data);
      }
    } catch (error) {
      console.error("Failed to fetch banners:", error);
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/products?limit=50");
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || data);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
    }
  }, []);

  const fetchStores = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/stores");
      if (res.ok) {
        const data = await res.json();
        setStores(data.stores || data);
      }
    } catch (error) {
      console.error("Failed to fetch stores:", error);
    }
  }, []);

  useEffect(() => {
    const loadAll = async () => {
      await Promise.all([fetchBanners(), fetchProducts(), fetchStores()]);
      setLoading(false);
    };
    loadAll();
  }, [fetchBanners, fetchProducts, fetchStores]);

  const openAddBanner = (type: string) => {
    setEditingBanner(null);
    setBannerForm({
      title: "",
      subtitle: "",
      image: "",
      link: "",
      type,
      position: banners.filter((b) => b.type === type).length,
    });
    setBannerDialogOpen(true);
  };

  const openEditBanner = (banner: BannerRecord) => {
    setEditingBanner(banner);
    setBannerForm({
      title: banner.title,
      subtitle: banner.subtitle || "",
      image: banner.image,
      link: banner.link || "",
      type: banner.type,
      position: banner.position,
    });
    setBannerDialogOpen(true);
  };

  const handleSaveBanner = async () => {
    if (!bannerForm.title.trim() || !bannerForm.image.trim()) {
      toast.error("Title and image are required");
      return;
    }

    setActionLoading(true);
    try {
      if (editingBanner) {
        const res = await fetch(`/api/banners?id=${editingBanner.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: bannerForm.title.trim(),
            subtitle: bannerForm.subtitle.trim() || null,
            image: bannerForm.image.trim(),
            link: bannerForm.link.trim() || null,
            type: bannerForm.type,
            position: bannerForm.position,
          }),
        });
        if (res.ok) {
          toast.success("Banner updated successfully");
          setBannerDialogOpen(false);
          fetchBanners();
        } else {
          toast.error("Failed to update banner");
        }
      } else {
        const res = await fetch("/api/banners", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: bannerForm.title.trim(),
            subtitle: bannerForm.subtitle.trim() || null,
            image: bannerForm.image.trim(),
            link: bannerForm.link.trim() || null,
            type: bannerForm.type,
            position: bannerForm.position,
          }),
        });
        if (res.ok) {
          toast.success("Banner created successfully");
          setBannerDialogOpen(false);
          fetchBanners();
        } else {
          toast.error("Failed to create banner");
        }
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteBanner = async () => {
    if (!selectedBanner) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/banners?id=${selectedBanner.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        toast.success("Banner deleted successfully");
        setDeleteDialogOpen(false);
        setSelectedBanner(null);
        fetchBanners();
      } else {
        toast.error("Failed to delete banner");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleBannerActive = async (banner: BannerRecord) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/banners?id=${banner.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !banner.isActive }),
      });
      if (res.ok) {
        toast.success(
          banner.isActive ? "Banner deactivated" : "Banner activated"
        );
        fetchBanners();
      } else {
        toast.error("Failed to update banner");
      }
    } catch {
      toast.error("An error occurred");
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleFeaturedProduct = async (product: ProductRecord) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFeatured: !product.isFeatured }),
      });
      if (res.ok) {
        toast.success(
          product.isFeatured
            ? `"${product.name}" removed from featured`
            : `"${product.name}" added to featured`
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

  const heroBanners = banners
    .filter((b) => b.type === "hero")
    .sort((a, b) => a.position - b.position);
  const promoBanners = banners
    .filter((b) => b.type === "promo")
    .sort((a, b) => a.position - b.position);
  const featuredProducts = products.filter((p) => p.isFeatured);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const renderBannerList = (bannerList: BannerRecord[], type: string) => (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button
          onClick={() => openAddBanner(type)}
          className="bg-amber-700 hover:bg-amber-800 text-white"
        >
          <Plus className="size-4 mr-2" />
          Add {type === "hero" ? "Hero" : "Promotional"} Banner
        </Button>
      </div>

      {bannerList.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title={`No ${type === "hero" ? "Hero" : "Promotional"} Banners`}
          description={`Add your first ${type} banner to display on the homepage.`}
          actionLabel="Add Banner"
          onAction={() => openAddBanner(type)}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {bannerList.map((banner) => (
            <Card
              key={banner.id}
              className={`border-amber-100 shadow-sm overflow-hidden group ${
                !banner.isActive ? "opacity-60" : ""
              }`}
            >
              <div className="aspect-[21/9] bg-amber-50 relative overflow-hidden">
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="size-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "";
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    size="icon"
                    variant="secondary"
                    className="size-8 bg-white/90 hover:bg-white shadow-sm"
                    onClick={() => handleToggleBannerActive(banner)}
                    disabled={actionLoading}
                    title={banner.isActive ? "Deactivate" : "Activate"}
                  >
                    {banner.isActive ? (
                      <EyeOff className="size-3.5 text-amber-700" />
                    ) : (
                      <Eye className="size-3.5 text-green-600" />
                    )}
                  </Button>
                  <Button
                    size="icon"
                    variant="secondary"
                    className="size-8 bg-white/90 hover:bg-white shadow-sm"
                    onClick={() => openEditBanner(banner)}
                  >
                    <Pencil className="size-3.5 text-amber-700" />
                  </Button>
                  <Button
                    size="icon"
                    variant="secondary"
                    className="size-8 bg-white/90 hover:bg-white shadow-sm"
                    onClick={() => {
                      setSelectedBanner(banner);
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="size-3.5 text-red-600" />
                  </Button>
                </div>
                <div className="absolute bottom-2 left-2 flex gap-1.5">
                  {!banner.isActive && (
                    <Badge className="bg-gray-800/80 text-white text-xs">
                      Inactive
                    </Badge>
                  )}
                  <Badge className="bg-amber-800/80 text-white text-xs">
                    <GripVertical className="size-3 mr-0.5" />
                    #{banner.position + 1}
                  </Badge>
                </div>
              </div>
              <CardContent className="p-3">
                <h4 className="font-medium text-amber-900 text-sm truncate">
                  {banner.title}
                </h4>
                {banner.subtitle && (
                  <p className="text-xs text-amber-600 truncate mt-0.5">
                    {banner.subtitle}
                  </p>
                )}
                {banner.link && (
                  <p className="text-xs text-blue-600 truncate mt-1">
                    {banner.link}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );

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
          Banner & Featured Management
        </h1>
        <p className="text-amber-600">
          Manage homepage banners and featured content
        </p>
      </motion.div>

      {/* Tabs */}
      <motion.div variants={itemVariants}>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-amber-100/50 border border-amber-200">
            <TabsTrigger
              value="hero"
              className="data-[state=active]:bg-white data-[state=active]:text-amber-900 gap-2"
            >
              <Sparkles className="size-4" />
              Hero Banners
            </TabsTrigger>
            <TabsTrigger
              value="promo"
              className="data-[state=active]:bg-white data-[state=active]:text-amber-900 gap-2"
            >
              <Megaphone className="size-4" />
              Promotional
            </TabsTrigger>
            <TabsTrigger
              value="products"
              className="data-[state=active]:bg-white data-[state=active]:text-amber-900 gap-2"
            >
              <ShoppingBag className="size-4" />
              Featured Products
            </TabsTrigger>
            <TabsTrigger
              value="stores"
              className="data-[state=active]:bg-white data-[state=active]:text-amber-900 gap-2"
            >
              <Store className="size-4" />
              Featured Stores
            </TabsTrigger>
          </TabsList>

          {/* Hero Banners Tab */}
          <TabsContent value="hero" className="mt-6">
            {renderBannerList(heroBanners, "hero")}
          </TabsContent>

          {/* Promo Banners Tab */}
          <TabsContent value="promo" className="mt-6">
            {renderBannerList(promoBanners, "promo")}
          </TabsContent>

          {/* Featured Products Tab */}
          <TabsContent value="products" className="mt-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-amber-600">
                  {featuredProducts.length} featured product
                  {featuredProducts.length !== 1 ? "s" : ""}
                </p>
              </div>

              <Card className="border-amber-100 shadow-sm">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-amber-100 hover:bg-transparent">
                          <TableHead className="text-amber-700">Product</TableHead>
                          <TableHead className="text-amber-700">Store</TableHead>
                          <TableHead className="text-amber-700 text-right">Price</TableHead>
                          <TableHead className="text-amber-700 text-center">Featured</TableHead>
                          <TableHead className="text-amber-700 text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {products.map((p) => (
                          <TableRow
                            key={p.id}
                            className={`border-amber-50 hover:bg-amber-50/50 ${
                              p.isFeatured ? "bg-purple-50/30" : ""
                            }`}
                          >
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <div className="size-10 rounded-lg border border-amber-100 overflow-hidden bg-amber-50 shrink-0">
                                  <img
                                    src={getProductImage(p.images)}
                                    alt={p.name}
                                    className="size-full object-cover"
                                  />
                                </div>
                                <p className="font-medium text-amber-900 text-sm">
                                  {p.name}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell className="text-amber-700 text-sm">
                              {p.store.name}
                            </TableCell>
                            <TableCell className="text-right font-medium text-amber-900">
                              {formatPrice(p.price)}
                            </TableCell>
                            <TableCell className="text-center">
                              {p.isFeatured ? (
                                <Badge
                                  variant="outline"
                                  className="bg-purple-100 text-purple-700 border-purple-200"
                                >
                                  <Star className="size-3 mr-1 fill-purple-500" />
                                  Featured
                                </Badge>
                              ) : (
                                <span className="text-amber-400 text-sm">—</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                size="sm"
                                variant={p.isFeatured ? "outline" : "default"}
                                className={
                                  p.isFeatured
                                    ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                                    : "bg-purple-600 hover:bg-purple-700 text-white"
                                }
                                onClick={() => handleToggleFeaturedProduct(p)}
                                disabled={actionLoading}
                              >
                                {p.isFeatured ? "Remove" : "Feature"}
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Featured Stores Tab */}
          <TabsContent value="stores" className="mt-6">
            <div className="space-y-4">
              <Card className="border-amber-100 shadow-sm">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-amber-100 hover:bg-transparent">
                          <TableHead className="text-amber-700">Store</TableHead>
                          <TableHead className="text-amber-700 text-center">Rating</TableHead>
                          <TableHead className="text-amber-700 text-center">Products</TableHead>
                          <TableHead className="text-amber-700">Status</TableHead>
                          <TableHead className="text-amber-700 text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {stores
                          .filter((s) => s.status === "APPROVED")
                          .map((s) => (
                            <TableRow
                              key={s.id}
                              className="border-amber-50 hover:bg-amber-50/50"
                            >
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  <Avatar className="size-9">
                                    {s.logo && (
                                      <AvatarImage src={s.logo} alt={s.name} />
                                    )}
                                    <AvatarFallback className="bg-amber-100 text-amber-800 text-xs font-medium">
                                      {getInitials(s.name)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <p className="font-medium text-amber-900 text-sm">
                                    {s.name}
                                  </p>
                                </div>
                              </TableCell>
                              <TableCell className="text-center">
                                <div className="flex items-center justify-center gap-1">
                                  <Star className="size-3.5 fill-amber-400 text-amber-400" />
                                  <span className="text-sm text-amber-700">
                                    {s.rating.toFixed(1)}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell className="text-center text-amber-700">
                                {s._count?.products ?? 0}
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant="outline"
                                  className="bg-green-100 text-green-800 border-green-200"
                                >
                                  {s.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <Button
                                  size="sm"
                                  variant={s.isFeatured ? "outline" : "default"}
                                  className={
                                    s.isFeatured
                                      ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                                      : "bg-purple-600 hover:bg-purple-700 text-white"
                                  }
                                  onClick={async () => {
                                    setActionLoading(true);
                                    try {
                                      const res = await fetch(
                                        "/api/admin/stores",
                                        {
                                          method: "PUT",
                                          headers: {
                                            "Content-Type": "application/json",
                                          },
                                          body: JSON.stringify({
                                            storeId: s.id,
                                            isFeatured: !s.isFeatured,
                                          }),
                                        }
                                      );
                                      if (res.ok) {
                                        toast.success(
                                          s.isFeatured
                                            ? `"${s.name}" removed from featured`
                                            : `"${s.name}" added to featured`
                                        );
                                        fetchStores();
                                      } else {
                                        toast.error(
                                          "Failed to update store"
                                        );
                                      }
                                    } catch {
                                      toast.error("An error occurred");
                                    } finally {
                                      setActionLoading(false);
                                    }
                                  }}
                                  disabled={actionLoading}
                                >
                                  {s.isFeatured ? "Unfeature" : "Feature"}
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* Banner Add/Edit Dialog */}
      <Dialog open={bannerDialogOpen} onOpenChange={setBannerDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-amber-900">
              {editingBanner ? "Edit Banner" : "Add Banner"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-amber-800">Title *</Label>
              <Input
                value={bannerForm.title}
                onChange={(e) =>
                  setBannerForm({ ...bannerForm, title: e.target.value })
                }
                placeholder="Banner title"
                className="mt-1.5 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
              />
            </div>
            <div>
              <Label className="text-amber-800">Subtitle</Label>
              <Input
                value={bannerForm.subtitle}
                onChange={(e) =>
                  setBannerForm({ ...bannerForm, subtitle: e.target.value })
                }
                placeholder="Optional subtitle"
                className="mt-1.5 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
              />
            </div>
            <div>
              <Label className="text-amber-800">Image URL *</Label>
              <Input
                value={bannerForm.image}
                onChange={(e) =>
                  setBannerForm({ ...bannerForm, image: e.target.value })
                }
                placeholder="https://example.com/banner.jpg"
                className="mt-1.5 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
              />
              {bannerForm.image && (
                <div className="mt-2 aspect-[21/9] max-w-sm rounded-lg border border-amber-100 overflow-hidden bg-amber-50">
                  <img
                    src={bannerForm.image}
                    alt="Preview"
                    className="size-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                </div>
              )}
            </div>
            <div>
              <Label className="text-amber-800">Link URL</Label>
              <Input
                value={bannerForm.link}
                onChange={(e) =>
                  setBannerForm({ ...bannerForm, link: e.target.value })
                }
                placeholder="/products or https://..."
                className="mt-1.5 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
              />
            </div>
            <div>
              <Label className="text-amber-800">Position</Label>
              <Input
                type="number"
                min={0}
                value={bannerForm.position}
                onChange={(e) =>
                  setBannerForm({
                    ...bannerForm,
                    position: parseInt(e.target.value) || 0,
                  })
                }
                className="mt-1.5 border-amber-200 focus:border-amber-400 focus:ring-amber-400 w-24"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setBannerDialogOpen(false)}
              className="border-amber-200"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveBanner}
              disabled={
                actionLoading ||
                !bannerForm.title.trim() ||
                !bannerForm.image.trim()
              }
              className="bg-amber-700 hover:bg-amber-800 text-white"
            >
              {actionLoading
                ? "Saving..."
                : editingBanner
                ? "Update Banner"
                : "Create Banner"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Banner Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-amber-900">Delete Banner</DialogTitle>
            <DialogDescription className="text-amber-600">
              Are you sure you want to delete the banner{" "}
              <span className="font-semibold text-amber-800">
                &quot;{selectedBanner?.title}&quot;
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
              onClick={handleDeleteBanner}
              disabled={actionLoading}
            >
              {actionLoading ? "Deleting..." : "Delete Banner"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
