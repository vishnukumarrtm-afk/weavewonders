"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  Store,
  Edit,
  MapPin,
  Phone,
  Mail,
  Globe,
  Star,
  Users,
  Image as ImageIcon,
  Landmark,
  Save,
  X,
  ShieldCheck,
  ShieldAlert,
  ShieldX,
  Clock,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import RatingStars from "@/components/shared/RatingStars";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface StoreData {
  id: string;
  name: string;
  slug: string;
  description: string;
  banner: string;
  logo: string;
  phone: string;
  email: string;
  address: string;
  rating: number;
  totalRatings: number;
  isOpen: boolean;
  status: string;
  followers: number;
  createdAt: string;
}

interface WorkerData {
  id: string;
  bankName: string;
  bankAccount: string;
  bankIfsc: string;
  store: StoreData | null;
}

interface StoreFormData {
  name: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  banner: string;
  logo: string;
}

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

const statusConfig: Record<string, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  PENDING: { icon: Clock, color: "text-yellow-700", bg: "bg-yellow-100 border-yellow-200", label: "Pending Approval" },
  APPROVED: { icon: ShieldCheck, color: "text-green-700", bg: "bg-green-100 border-green-200", label: "Approved" },
  REJECTED: { icon: ShieldX, color: "text-red-700", bg: "bg-red-100 border-red-200", label: "Rejected" },
  SUSPENDED: { icon: ShieldAlert, color: "text-orange-700", bg: "bg-orange-100 border-orange-200", label: "Suspended" },
};

export default function WorkerStorePage() {
  const { user } = useAuth();
  const [worker, setWorker] = useState<WorkerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [formData, setFormData] = useState<StoreFormData>({
    name: "",
    description: "",
    phone: "",
    email: "",
    address: "",
    banner: "",
    logo: "",
  });
  const [bankForm, setBankForm] = useState({
    bankName: "",
    bankAccount: "",
    bankIfsc: "",
  });
  const [savingBank, setSavingBank] = useState(false);

  const fetchWorkerData = async () => {
    if (!user) return;
    try {
      const meRes = await fetch(`/api/auth/me?uid=${user.firebaseUid}`);
      if (!meRes.ok) return;
      const meData = await meRes.json();
      const workerData = meData.data?.worker;
      if (workerData) {
        setWorker(workerData);
        if (workerData.store) {
          setFormData({
            name: workerData.store.name || "",
            description: workerData.store.description || "",
            phone: workerData.store.phone || "",
            email: workerData.store.email || "",
            address: workerData.store.address || "",
            banner: workerData.store.banner || "",
            logo: workerData.store.logo || "",
          });
        }
        setBankForm({
          bankName: workerData.bankName || "",
          bankAccount: workerData.bankAccount || "",
          bankIfsc: workerData.bankIfsc || "",
        });
      }
    } catch (error) {
      console.error("Failed to fetch worker data:", error);
      toast.error("Failed to load store data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkerData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleCreateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!worker) return;
    if (!formData.name.trim()) {
      toast.error("Store name is required");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/stores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workerId: worker.id,
          name: formData.name,
          description: formData.description,
          phone: formData.phone,
          email: formData.email,
          address: formData.address,
          banner: formData.banner,
          logo: formData.logo,
        }),
      });
      if (res.ok) {
        toast.success("Store created successfully!");
        await fetchWorkerData();
      } else {
        const errorData = await res.json();
        toast.error(errorData.error || "Failed to create store");
      }
    } catch (error) {
      console.error("Failed to create store:", error);
      toast.error("Failed to create store");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!worker?.store) return;
    if (!formData.name.trim()) {
      toast.error("Store name is required");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/stores/${worker.store.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          phone: formData.phone,
          email: formData.email,
          address: formData.address,
          banner: formData.banner,
          logo: formData.logo,
        }),
      });
      if (res.ok) {
        toast.success("Store updated successfully!");
        setEditDialogOpen(false);
        await fetchWorkerData();
      } else {
        const errorData = await res.json();
        toast.error(errorData.error || "Failed to update store");
      }
    } catch (error) {
      console.error("Failed to update store:", error);
      toast.error("Failed to update store");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleOpen = async () => {
    if (!worker?.store) return;
    try {
      const res = await fetch(`/api/stores/${worker.store.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isOpen: !worker.store.isOpen }),
      });
      if (res.ok) {
        toast.success(
          worker.store.isOpen ? "Store closed" : "Store opened"
        );
        await fetchWorkerData();
      } else {
        toast.error("Failed to update store status");
      }
    } catch {
      toast.error("Failed to update store status");
    }
  };

  const handleSaveBank = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!worker) return;
    setSavingBank(true);
    try {
      const res = await fetch(`/api/workers/${worker.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bankForm),
      });
      if (res.ok) {
        toast.success("Bank details updated!");
        await fetchWorkerData();
      } else {
        toast.error("Failed to update bank details");
      }
    } catch {
      toast.error("Failed to update bank details");
    } finally {
      setSavingBank(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!worker) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-amber-900">Store Management</h1>
        <Card className="border-amber-100">
          <CardContent className="p-8 text-center">
            <p className="text-amber-600">
              Worker profile not found. Please contact support.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // No store yet – show create form
  if (!worker.store) {
    return (
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        <motion.div variants={itemVariants}>
          <h1 className="text-2xl font-bold text-amber-900">
            Create Your Store
          </h1>
          <p className="text-amber-600">
            Set up your store to start selling on WeaveWonders
          </p>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="border-amber-100 shadow-sm max-w-2xl">
            <CardContent className="p-6">
              <form onSubmit={handleCreateStore} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-amber-800">
                    Store Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="e.g., Traditional Handlooms by Ravi"
                    className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="text-amber-800">
                    Description
                  </Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Tell customers about your store and products..."
                    rows={4}
                    className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-amber-800">
                      Phone Number
                    </Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      placeholder="+91 9876543210"
                      className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-amber-800">
                      Store Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      placeholder="store@example.com"
                      className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address" className="text-amber-800">
                    Address
                  </Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    placeholder="Store address..."
                    rows={2}
                    className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="banner" className="text-amber-800">
                      Banner Image URL
                    </Label>
                    <Input
                      id="banner"
                      value={formData.banner}
                      onChange={(e) =>
                        setFormData({ ...formData, banner: e.target.value })
                      }
                      placeholder="https://..."
                      className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="logo" className="text-amber-800">
                      Logo Image URL
                    </Label>
                    <Input
                      id="logo"
                      value={formData.logo}
                      onChange={(e) =>
                        setFormData({ ...formData, logo: e.target.value })
                      }
                      placeholder="https://..."
                      className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-amber-700 text-white hover:bg-amber-800 h-11"
                >
                  {saving ? (
                    <>
                      <LoadingSpinner size="sm" label="" className="mr-2" />
                      Creating Store...
                    </>
                  ) : (
                    <>
                      <Store className="mr-2 size-4" />
                      Create Store
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    );
  }

  // Store exists – show store details
  const store = worker.store;
  const stStatus = statusConfig[store.status] || statusConfig.PENDING;
  const StatusIcon = stStatus.icon;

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
          <h1 className="text-2xl font-bold text-amber-900">
            Store Management
          </h1>
          <p className="text-amber-600">Manage your store settings and info</p>
        </div>
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-amber-700 text-white hover:bg-amber-800 gap-2">
              <Edit className="size-4" />
              Edit Store
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-amber-900">Edit Store</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdateStore} className="space-y-4">
              <div className="space-y-2">
                <Label className="text-amber-800">Store Name</Label>
                <Input
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="text-amber-800">Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={3}
                  className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-amber-800">Phone</Label>
                  <Input
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-amber-800">Email</Label>
                  <Input
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-amber-800">Address</Label>
                <Textarea
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  rows={2}
                  className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-amber-800">Banner URL</Label>
                  <Input
                    value={formData.banner}
                    onChange={(e) =>
                      setFormData({ ...formData, banner: e.target.value })
                    }
                    className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-amber-800">Logo URL</Label>
                  <Input
                    value={formData.logo}
                    onChange={(e) =>
                      setFormData({ ...formData, logo: e.target.value })
                    }
                    className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditDialogOpen(false)}
                  className="border-amber-200 text-amber-700"
                >
                  <X className="mr-1 size-4" />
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
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </motion.div>

      {/* Banner Preview */}
      {store.banner && (
        <motion.div variants={itemVariants}>
          <Card className="border-amber-100 shadow-sm overflow-hidden">
            <div className="relative h-48 md:h-56">
              <img
                src={store.banner}
                alt="Store banner"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />
              <div className="absolute bottom-4 left-4 flex items-center gap-3">
                {store.logo && (
                  <img
                    src={store.logo}
                    alt="Store logo"
                    className="size-14 rounded-full border-2 border-white object-cover shadow-md"
                  />
                )}
                <div>
                  <h2 className="text-xl font-bold text-white">
                    {store.name}
                  </h2>
                  <p className="text-sm text-white/80">
                    @{store.slug}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Store Info */}
        <motion.div variants={itemVariants} className="lg:col-span-2 space-y-6">
          <Card className="border-amber-100 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold text-amber-900">
                  Store Information
                </CardTitle>
                <Badge
                  variant="outline"
                  className={`${stStatus.bg} ${stStatus.color} gap-1`}
                >
                  <StatusIcon className="size-3" />
                  {stStatus.label}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-amber-900">
                  {store.name}
                </h3>
                {store.description && (
                  <p className="mt-1 text-sm text-amber-600 leading-relaxed">
                    {store.description}
                  </p>
                )}
              </div>

              <Separator className="bg-amber-100" />

              <div className="grid gap-4 sm:grid-cols-2">
                {store.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="size-4 text-amber-500" />
                    <span className="text-amber-700">{store.phone}</span>
                  </div>
                )}
                {store.email && (
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="size-4 text-amber-500" />
                    <span className="text-amber-700">{store.email}</span>
                  </div>
                )}
                {store.address && (
                  <div className="flex items-start gap-2 text-sm sm:col-span-2">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-amber-500" />
                    <span className="text-amber-700">{store.address}</span>
                  </div>
                )}
              </div>

              <Separator className="bg-amber-100" />

              {/* Open/Close Toggle */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-amber-800">
                    Store Status
                  </p>
                  <p className="text-xs text-amber-500">
                    {store.isOpen
                      ? "Your store is open and accepting orders"
                      : "Your store is closed. Customers cannot place orders."}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleToggleOpen}
                  className={`gap-2 ${
                    store.isOpen
                      ? "border-green-200 text-green-700 hover:bg-green-50"
                      : "border-red-200 text-red-700 hover:bg-red-50"
                  }`}
                >
                  {store.isOpen ? (
                    <>
                      <ToggleRight className="size-4" />
                      Open
                    </>
                  ) : (
                    <>
                      <ToggleLeft className="size-4" />
                      Closed
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Bank Details */}
          <Card className="border-amber-100 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg font-semibold text-amber-900">
                <Landmark className="size-5" />
                Bank Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveBank} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label className="text-amber-800">Bank Name</Label>
                    <Input
                      value={bankForm.bankName}
                      onChange={(e) =>
                        setBankForm({ ...bankForm, bankName: e.target.value })
                      }
                      placeholder="e.g., State Bank of India"
                      className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-amber-800">Account Number</Label>
                    <Input
                      value={bankForm.bankAccount}
                      onChange={(e) =>
                        setBankForm({
                          ...bankForm,
                          bankAccount: e.target.value,
                        })
                      }
                      placeholder="Account number"
                      className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-amber-800">IFSC Code</Label>
                    <Input
                      value={bankForm.bankIfsc}
                      onChange={(e) =>
                        setBankForm({ ...bankForm, bankIfsc: e.target.value })
                      }
                      placeholder="e.g., SBIN0001234"
                      className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  disabled={savingBank}
                  className="bg-amber-700 text-white hover:bg-amber-800"
                >
                  {savingBank ? (
                    <>
                      <LoadingSpinner size="sm" label="" className="mr-2" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-1 size-4" />
                      Save Bank Details
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>

        {/* Sidebar Stats */}
        <motion.div variants={itemVariants} className="space-y-6">
          <Card className="border-amber-100 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-semibold text-amber-900">
                Store Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-amber-700">
                  <Star className="size-4 text-yellow-500" />
                  Rating
                </div>
                <div className="flex items-center gap-2">
                  <RatingStars rating={store.rating} size="sm" />
                  <span className="text-sm font-medium text-amber-900">
                    {store.rating.toFixed(1)}
                  </span>
                </div>
              </div>
              <Separator className="bg-amber-100" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-amber-700">
                  <Star className="size-4 text-amber-500" />
                  Total Ratings
                </div>
                <span className="text-sm font-medium text-amber-900">
                  {store.totalRatings}
                </span>
              </div>
              <Separator className="bg-amber-100" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-amber-700">
                  <Users className="size-4 text-blue-500" />
                  Followers
                </div>
                <span className="text-sm font-medium text-amber-900">
                  {store.followers}
                </span>
              </div>
              <Separator className="bg-amber-100" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-amber-700">
                  <Globe className="size-4 text-green-500" />
                  Store URL
                </div>
                <span className="text-xs font-medium text-amber-600 truncate max-w-30">
                  /store/{store.slug}
                </span>
              </div>
              <Separator className="bg-amber-100" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-amber-700">
                  <ImageIcon className="size-4 text-purple-500" />
                  Created
                </div>
                <span className="text-sm font-medium text-amber-900">
                  {new Date(store.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Logo Preview */}
          {store.logo && (
            <Card className="border-amber-100 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold text-amber-900">
                  Store Logo
                </CardTitle>
              </CardHeader>
              <CardContent className="flex justify-center">
                <img
                  src={store.logo}
                  alt="Store logo"
                  className="size-32 rounded-xl object-cover border border-amber-200"
                />
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
