"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Check,
  Home,
  Building2,
  Phone,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/lib/auth-context";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface Address {
  id: string;
  userId: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  isDefault: boolean;
}

const emptyForm = {
  label: "Home",
  fullName: "",
  phone: "",
  street: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
  isDefault: false,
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
  visible: { opacity: 1, y: 0 },
};

export default function AddressesPage() {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [deletingAddressId, setDeletingAddressId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const fetchAddresses = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/addresses?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setAddresses(data.data || []);
      }
    } catch (error) {
      console.error("Error fetching addresses:", error);
      toast.error("Failed to load addresses");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchAddresses();
  }, [fetchAddresses]);

  const openAddDialog = () => {
    setEditingAddress(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEditDialog = (address: Address) => {
    setEditingAddress(address);
    setForm({
      label: address.label,
      fullName: address.fullName,
      phone: address.phone,
      street: address.street,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      country: address.country,
      isDefault: address.isDefault,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.fullName || !form.phone || !form.street || !form.city || !form.state || !form.pincode) {
      toast.error("Please fill in all required fields");
      return;
    }

    setSaving(true);
    try {
      if (editingAddress) {
        // Update existing
        const res = await fetch("/api/addresses", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: editingAddress.id, ...form }),
        });
        if (res.ok) {
          const data = await res.json();
          setAddresses((prev) =>
            prev.map((a) => {
              if (a.id === editingAddress.id) return data.data;
              if (form.isDefault && a.isDefault) return { ...a, isDefault: false };
              return a;
            })
          );
          toast.success("Address updated");
        } else {
          toast.error("Failed to update address");
        }
      } else {
        // Create new
        const res = await fetch("/api/addresses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, userId: user?.id }),
        });
        if (res.ok) {
          const data = await res.json();
          setAddresses((prev) => {
            if (data.data.isDefault) {
              return [data.data, ...prev.map((a) => ({ ...a, isDefault: false }))];
            }
            return [data.data, ...prev];
          });
          toast.success("Address added");
        } else {
          toast.error("Failed to add address");
        }
      }
      setDialogOpen(false);
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingAddressId) return;
    try {
      const res = await fetch(`/api/addresses?id=${deletingAddressId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setAddresses((prev) => prev.filter((a) => a.id !== deletingAddressId));
        toast.success("Address deleted");
      } else {
        toast.error("Failed to delete address");
      }
    } catch {
      toast.error("Failed to delete address");
    } finally {
      setDeleteDialogOpen(false);
      setDeletingAddressId(null);
    }
  };

  const setAsDefault = async (addressId: string) => {
    try {
      const res = await fetch("/api/addresses", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: addressId, isDefault: true }),
      });
      if (res.ok) {
        setAddresses((prev) =>
          prev.map((a) => ({
            ...a,
            isDefault: a.id === addressId,
          }))
        );
        toast.success("Default address updated");
      } else {
        toast.error("Failed to update default address");
      }
    } catch {
      toast.error("Failed to update default address");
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
      <motion.div
        variants={itemVariants}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-amber-900 md:text-3xl">
            My Addresses
          </h1>
          <p className="mt-1 text-sm text-amber-500">
            Manage your shipping addresses
          </p>
        </div>
        <Button
          onClick={openAddDialog}
          className="gap-2 bg-amber-700 text-white hover:bg-amber-800"
        >
          <Plus className="size-4" />
          <span className="hidden sm:inline">Add Address</span>
        </Button>
      </motion.div>

      {addresses.length === 0 ? (
        <motion.div variants={itemVariants}>
          <EmptyState
            icon={MapPin}
            title="No addresses saved"
            description="Add a shipping address to make checkout faster."
            actionLabel="Add Address"
            onAction={openAddDialog}
          />
        </motion.div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {addresses.map((address) => (
            <motion.div key={address.id} variants={itemVariants}>
              <Card
                className={`border-amber-100 shadow-sm transition-shadow hover:shadow-md ${
                  address.isDefault ? "ring-2 ring-amber-400 ring-offset-1" : ""
                }`}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex size-8 items-center justify-center rounded-lg bg-amber-100">
                        {address.label.toLowerCase() === "office" ? (
                          <Building2 className="size-4 text-amber-700" />
                        ) : (
                          <Home className="size-4 text-amber-700" />
                        )}
                      </div>
                      <div>
                        <Badge
                          variant="outline"
                          className="border-amber-200 text-amber-700"
                        >
                          {address.label}
                        </Badge>
                      </div>
                      {address.isDefault && (
                        <Badge className="bg-amber-100 text-amber-800">
                          Default
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5">
                    <p className="text-sm font-semibold text-amber-900">
                      {address.fullName}
                    </p>
                    <p className="text-xs text-amber-600">
                      {address.street}
                    </p>
                    <p className="text-xs text-amber-600">
                      {address.city}, {address.state} {address.pincode}
                    </p>
                    <p className="text-xs text-amber-600">
                      {address.country}
                    </p>
                    <div className="flex items-center gap-1 pt-1">
                      <Phone className="size-3 text-amber-500" />
                      <span className="text-xs text-amber-500">
                        {address.phone}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-amber-50 pt-3">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 border-amber-200 text-xs text-amber-700 hover:bg-amber-50"
                      onClick={() => openEditDialog(address)}
                    >
                      <Pencil className="size-3" />
                      Edit
                    </Button>
                    {!address.isDefault && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5 border-amber-200 text-xs text-amber-700 hover:bg-amber-50"
                        onClick={() => setAsDefault(address.id)}
                      >
                        <Check className="size-3" />
                        Set Default
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 border-red-200 text-xs text-red-500 hover:bg-red-50 hover:text-red-600"
                      onClick={() => {
                        setDeletingAddressId(address.id);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="size-3" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-amber-900">
              {editingAddress ? "Edit Address" : "Add New Address"}
            </DialogTitle>
            <DialogDescription className="text-amber-600">
              {editingAddress
                ? "Update the address details below."
                : "Fill in the details for your new address."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-amber-700">Label</Label>
              <Input
                value={form.label}
                onChange={(e) =>
                  setForm((p) => ({ ...p, label: e.target.value }))
                }
                placeholder="Home, Office..."
                className="border-amber-200 focus-visible:ring-amber-500"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-amber-700">Full Name *</Label>
              <Input
                value={form.fullName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, fullName: e.target.value }))
                }
                placeholder="Full name"
                className="border-amber-200 focus-visible:ring-amber-500"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-amber-700">Phone *</Label>
              <Input
                value={form.phone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phone: e.target.value }))
                }
                placeholder="Phone number"
                className="border-amber-200 focus-visible:ring-amber-500"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs text-amber-700">
                Street Address *
              </Label>
              <Input
                value={form.street}
                onChange={(e) =>
                  setForm((p) => ({ ...p, street: e.target.value }))
                }
                placeholder="Street address, area"
                className="border-amber-200 focus-visible:ring-amber-500"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-amber-700">City *</Label>
              <Input
                value={form.city}
                onChange={(e) =>
                  setForm((p) => ({ ...p, city: e.target.value }))
                }
                placeholder="City"
                className="border-amber-200 focus-visible:ring-amber-500"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-amber-700">State *</Label>
              <Input
                value={form.state}
                onChange={(e) =>
                  setForm((p) => ({ ...p, state: e.target.value }))
                }
                placeholder="State"
                className="border-amber-200 focus-visible:ring-amber-500"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-amber-700">Pincode *</Label>
              <Input
                value={form.pincode}
                onChange={(e) =>
                  setForm((p) => ({ ...p, pincode: e.target.value }))
                }
                placeholder="6-digit pincode"
                className="border-amber-200 focus-visible:ring-amber-500"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-amber-700">Country</Label>
              <Input
                value={form.country}
                onChange={(e) =>
                  setForm((p) => ({ ...p, country: e.target.value }))
                }
                placeholder="Country"
                className="border-amber-200 focus-visible:ring-amber-500"
              />
            </div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <Checkbox
                id="isDefault"
                checked={form.isDefault}
                onCheckedChange={(checked) =>
                  setForm((p) => ({ ...p, isDefault: checked === true }))
                }
              />
              <Label htmlFor="isDefault" className="text-sm text-amber-700">
                Set as default address
              </Label>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              className="border-amber-200 text-amber-700"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="gap-2 bg-amber-700 text-white hover:bg-amber-800"
            >
              {saving ? (
                <>
                  <LoadingSpinner size="sm" label="" />
                  Saving...
                </>
              ) : editingAddress ? (
                "Update Address"
              ) : (
                "Add Address"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-amber-900">
              Delete Address
            </DialogTitle>
            <DialogDescription className="text-amber-600">
              Are you sure you want to delete this address? This action cannot
              be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              className="border-amber-200 text-amber-700"
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete Address
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
