"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  MapPin,
  CreditCard,
  ShoppingBag,
  Plus,
  Check,
  Truck,
  Store,
  ChevronRight,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/lib/auth-context";
import { formatPrice, getProductImage } from "@/lib/helpers";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";

interface Address {
  id: string;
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

interface CartProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  images: string[];
  store: {
    id: string;
    name: string;
    slug: string;
    logo?: string;
  };
}

interface CartItem {
  id: string;
  productId: string;
  quantity: number;
  product: CartProduct;
}

type PaymentMethod = "COD" | "UPI" | "CARD";

const paymentMethods: { value: PaymentMethod; label: string; description: string }[] = [
  { value: "COD", label: "Cash on Delivery", description: "Pay when you receive your order" },
  { value: "UPI", label: "UPI", description: "Pay via UPI (GPay, PhonePe, etc.)" },
  { value: "CARD", label: "Credit / Debit Card", description: "Pay with your card" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function CheckoutPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);

  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [showNewAddress, setShowNewAddress] = useState(false);

  const [newAddress, setNewAddress] = useState({
    label: "Home",
    fullName: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
    isDefault: false,
  });

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      const [addressRes, cartRes] = await Promise.all([
        fetch(`/api/addresses?userId=${user.id}`),
        fetch(`/api/cart?userId=${user.id}`),
      ]);

      if (addressRes.ok) {
        const addressData = await addressRes.json();
        const addrs: Address[] = addressData.data || [];
        setAddresses(addrs);
        const defaultAddr = addrs.find((a) => a.isDefault);
        if (defaultAddr) setSelectedAddressId(defaultAddr.id);
        else if (addrs.length > 0) setSelectedAddressId(addrs[0].id);
      }

      if (cartRes.ok) {
        const cartData = await cartRes.json();
        setCartItems(cartData.data || []);
      }
    } catch (error) {
      console.error("Error fetching checkout data:", error);
      toast.error("Failed to load checkout data");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddAddress = async () => {
    if (
      !newAddress.fullName ||
      !newAddress.phone ||
      !newAddress.street ||
      !newAddress.city ||
      !newAddress.state ||
      !newAddress.pincode
    ) {
      toast.error("Please fill in all required address fields");
      return;
    }
    try {
      const res = await fetch("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newAddress, userId: user?.id }),
      });
      if (res.ok) {
        const data = await res.json();
        const created: Address = data.data;
        setAddresses((prev) => {
          if (created.isDefault) {
            return [
              created,
              ...prev.map((a) => ({ ...a, isDefault: false })),
            ];
          }
          return [created, ...prev];
        });
        setSelectedAddressId(created.id);
        setShowNewAddress(false);
        setNewAddress({
          label: "Home",
          fullName: "",
          phone: "",
          street: "",
          city: "",
          state: "",
          pincode: "",
          country: "India",
          isDefault: false,
        });
        toast.success("Address added successfully");
      } else {
        toast.error("Failed to add address");
      }
    } catch {
      toast.error("Failed to add address");
    }
  };

  // Group cart items by store
  const storeGroups = cartItems.reduce<Record<string, CartItem[]>>(
    (groups, item) => {
      const storeId = item.product.store.id;
      if (!groups[storeId]) groups[storeId] = [];
      groups[storeId].push(item);
      return groups;
    },
    {}
  );

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const shippingFee = subtotal >= 500 ? 0 : 49;
  const total = subtotal + shippingFee;

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      toast.error("Please select a shipping address");
      return;
    }
    if (cartItems.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    setPlacing(true);
    try {
      const storeIds = Object.keys(storeGroups);
      const orderPromises = storeIds.map((storeId) =>
        fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user?.id,
            storeId,
            addressId: selectedAddressId,
            paymentMethod,
          }),
        })
      );

      const results = await Promise.all(orderPromises);
      const allSuccessful = results.every((r) => r.ok);

      if (allSuccessful) {
        toast.success(
          `${storeIds.length === 1 ? "Order" : `${storeIds.length} orders`} placed successfully!`
        );
        router.push("/dashboard/my-orders");
      } else {
        toast.error("Some orders failed to place. Please check your orders.");
        router.push("/dashboard/my-orders");
      }
    } catch {
      toast.error("Failed to place order");
    } finally {
      setPlacing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-amber-900 md:text-3xl">
          Checkout
        </h1>
        <EmptyState
          icon={ShoppingBag}
          title="Nothing to checkout"
          description="Your cart is empty. Add some items before checking out."
          actionLabel="Browse Products"
          actionHref="/products"
        />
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
      <motion.h1
        variants={itemVariants}
        className="text-2xl font-bold text-amber-900 md:text-3xl"
      >
        Checkout
      </motion.h1>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Address & Payment */}
        <div className="space-y-6 lg:col-span-2">
          {/* Step 1: Shipping Address */}
          <motion.div variants={itemVariants}>
            <Card className="border-amber-100 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="flex size-7 items-center justify-center rounded-full bg-amber-700 text-xs font-bold text-white">
                    1
                  </div>
                  <CardTitle className="text-lg text-amber-900">
                    Shipping Address
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {addresses.length === 0 && !showNewAddress ? (
                  <div className="py-4 text-center">
                    <MapPin className="mx-auto size-10 text-amber-300" />
                    <p className="mt-2 text-sm text-amber-600">
                      No addresses found. Add one to continue.
                    </p>
                    <Button
                      onClick={() => setShowNewAddress(true)}
                      className="mt-3 gap-2 bg-amber-700 text-white hover:bg-amber-800"
                    >
                      <Plus className="size-4" />
                      Add Address
                    </Button>
                  </div>
                ) : (
                  <>
                    {/* Address Cards */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      {addresses.map((addr) => (
                        <div
                          key={addr.id}
                          onClick={() => setSelectedAddressId(addr.id)}
                          className={`cursor-pointer rounded-lg border-2 p-3 transition-all ${
                            selectedAddressId === addr.id
                              ? "border-amber-600 bg-amber-50/50"
                              : "border-amber-100 hover:border-amber-300"
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2">
                              <Badge
                                variant="outline"
                                className="border-amber-200 text-amber-700"
                              >
                                {addr.label}
                              </Badge>
                              {addr.isDefault && (
                                <Badge className="bg-amber-100 text-amber-700">
                                  Default
                                </Badge>
                              )}
                            </div>
                            {selectedAddressId === addr.id && (
                              <Check className="size-5 text-amber-700" />
                            )}
                          </div>
                          <p className="mt-2 text-sm font-medium text-amber-900">
                            {addr.fullName}
                          </p>
                          <p className="mt-1 text-xs text-amber-600">
                            {addr.street}, {addr.city}, {addr.state}{" "}
                            {addr.pincode}
                          </p>
                          <p className="mt-0.5 text-xs text-amber-500">
                            {addr.phone}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Add New Address Button / Form */}
                    {!showNewAddress ? (
                      <Button
                        variant="outline"
                        onClick={() => setShowNewAddress(true)}
                        className="gap-2 border-amber-200 text-amber-700 hover:bg-amber-50"
                      >
                        <Plus className="size-4" />
                        Add New Address
                      </Button>
                    ) : (
                      <div className="space-y-4 rounded-lg border border-amber-200 bg-amber-50/30 p-4">
                        <h3 className="text-sm font-semibold text-amber-900">
                          New Address
                        </h3>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <Label className="text-xs text-amber-700">
                              Label
                            </Label>
                            <Input
                              value={newAddress.label}
                              onChange={(e) =>
                                setNewAddress((p) => ({
                                  ...p,
                                  label: e.target.value,
                                }))
                              }
                              placeholder="Home, Office..."
                              className="border-amber-200 focus-visible:ring-amber-500"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-amber-700">
                              Full Name *
                            </Label>
                            <Input
                              value={newAddress.fullName}
                              onChange={(e) =>
                                setNewAddress((p) => ({
                                  ...p,
                                  fullName: e.target.value,
                                }))
                              }
                              placeholder="Full name"
                              className="border-amber-200 focus-visible:ring-amber-500"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-amber-700">
                              Phone *
                            </Label>
                            <Input
                              value={newAddress.phone}
                              onChange={(e) =>
                                setNewAddress((p) => ({
                                  ...p,
                                  phone: e.target.value,
                                }))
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
                              value={newAddress.street}
                              onChange={(e) =>
                                setNewAddress((p) => ({
                                  ...p,
                                  street: e.target.value,
                                }))
                              }
                              placeholder="Street address"
                              className="border-amber-200 focus-visible:ring-amber-500"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-amber-700">
                              City *
                            </Label>
                            <Input
                              value={newAddress.city}
                              onChange={(e) =>
                                setNewAddress((p) => ({
                                  ...p,
                                  city: e.target.value,
                                }))
                              }
                              placeholder="City"
                              className="border-amber-200 focus-visible:ring-amber-500"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-amber-700">
                              State *
                            </Label>
                            <Input
                              value={newAddress.state}
                              onChange={(e) =>
                                setNewAddress((p) => ({
                                  ...p,
                                  state: e.target.value,
                                }))
                              }
                              placeholder="State"
                              className="border-amber-200 focus-visible:ring-amber-500"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-amber-700">
                              Pincode *
                            </Label>
                            <Input
                              value={newAddress.pincode}
                              onChange={(e) =>
                                setNewAddress((p) => ({
                                  ...p,
                                  pincode: e.target.value,
                                }))
                              }
                              placeholder="Pincode"
                              className="border-amber-200 focus-visible:ring-amber-500"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs text-amber-700">
                              Country
                            </Label>
                            <Input
                              value={newAddress.country}
                              onChange={(e) =>
                                setNewAddress((p) => ({
                                  ...p,
                                  country: e.target.value,
                                }))
                              }
                              placeholder="Country"
                              className="border-amber-200 focus-visible:ring-amber-500"
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id="defaultAddr"
                            checked={newAddress.isDefault}
                            onCheckedChange={(checked) =>
                              setNewAddress((p) => ({
                                ...p,
                                isDefault: checked === true,
                              }))
                            }
                          />
                          <Label
                            htmlFor="defaultAddr"
                            className="text-xs text-amber-700"
                          >
                            Set as default address
                          </Label>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            onClick={handleAddAddress}
                            className="bg-amber-700 text-white hover:bg-amber-800"
                          >
                            Save Address
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => setShowNewAddress(false)}
                            className="border-amber-200 text-amber-700"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Step 2: Payment Method */}
          <motion.div variants={itemVariants}>
            <Card className="border-amber-100 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="flex size-7 items-center justify-center rounded-full bg-amber-700 text-xs font-bold text-white">
                    2
                  </div>
                  <CardTitle className="text-lg text-amber-900">
                    Payment Method
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {paymentMethods.map((method) => (
                  <div
                    key={method.value}
                    onClick={() => setPaymentMethod(method.value)}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border-2 p-3 transition-all ${
                      paymentMethod === method.value
                        ? "border-amber-600 bg-amber-50/50"
                        : "border-amber-100 hover:border-amber-300"
                    }`}
                  >
                    <div
                      className={`flex size-5 items-center justify-center rounded-full border-2 ${
                        paymentMethod === method.value
                          ? "border-amber-700 bg-amber-700"
                          : "border-amber-300"
                      }`}
                    >
                      {paymentMethod === method.value && (
                        <div className="size-2 rounded-full bg-white" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-amber-900">
                        {method.label}
                      </p>
                      <p className="text-xs text-amber-500">
                        {method.description}
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>

          {/* Step 3: Order Items Review */}
          <motion.div variants={itemVariants}>
            <Card className="border-amber-100 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <div className="flex size-7 items-center justify-center rounded-full bg-amber-700 text-xs font-bold text-white">
                    3
                  </div>
                  <CardTitle className="text-lg text-amber-900">
                    Order Review
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(storeGroups).map(
                  ([storeId, items], groupIndex) => (
                    <div key={storeId}>
                      {groupIndex > 0 && (
                        <Separator className="my-4 bg-amber-100" />
                      )}
                      <div className="mb-3 flex items-center gap-2">
                        <Store className="size-4 text-amber-600" />
                        <span className="text-sm font-semibold text-amber-800">
                          {items[0].product.store.name}
                        </span>
                        <Badge
                          variant="outline"
                          className="border-amber-200 text-amber-600"
                        >
                          {items.length} {items.length === 1 ? "item" : "items"}
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        {items.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center gap-3 rounded-lg bg-amber-50/50 p-2"
                          >
                            <div className="relative size-12 shrink-0 overflow-hidden rounded bg-white">
                              <Image
                                src={getProductImage(item.product.images)}
                                alt={item.product.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-amber-900">
                                {item.product.name}
                              </p>
                              <p className="text-xs text-amber-500">
                                Qty: {item.quantity} × {formatPrice(item.product.price)}
                              </p>
                            </div>
                            <span className="text-sm font-semibold text-amber-900">
                              {formatPrice(item.product.price * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Right Column: Summary */}
        <motion.div variants={itemVariants}>
          <Card className="sticky top-6 border-amber-100 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-amber-900">
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-amber-600">
                    Items ({cartItems.length})
                  </span>
                  <span className="font-medium text-amber-900">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-amber-600">Shipping</span>
                  <span className="font-medium text-amber-900">
                    {shippingFee === 0 ? (
                      <span className="text-green-600">FREE</span>
                    ) : (
                      formatPrice(shippingFee)
                    )}
                  </span>
                </div>
              </div>

              <Separator className="bg-amber-100" />

              <div className="flex items-center justify-between">
                <span className="text-base font-semibold text-amber-900">
                  Total
                </span>
                <span className="text-lg font-bold text-amber-900">
                  {formatPrice(total)}
                </span>
              </div>

              {Object.keys(storeGroups).length > 1 && (
                <div className="rounded-lg bg-amber-50 p-3">
                  <div className="flex items-center gap-2">
                    <Truck className="size-4 text-amber-600" />
                    <p className="text-xs text-amber-700">
                      Your order will be split into{" "}
                      <strong>{Object.keys(storeGroups).length} orders</strong>{" "}
                      (one per store) for faster delivery.
                    </p>
                  </div>
                </div>
              )}

              {/* Selected Address Preview */}
              {selectedAddressId && (
                <div className="rounded-lg border border-amber-100 p-3">
                  <p className="text-xs font-semibold text-amber-700">
                    Deliver to:
                  </p>
                  {(() => {
                    const addr = addresses.find(
                      (a) => a.id === selectedAddressId
                    );
                    if (!addr) return null;
                    return (
                      <div className="mt-1">
                        <p className="text-sm font-medium text-amber-900">
                          {addr.fullName}
                        </p>
                        <p className="text-xs text-amber-600">
                          {addr.street}, {addr.city}, {addr.state}{" "}
                          {addr.pincode}
                        </p>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Payment Method Preview */}
              <div className="rounded-lg border border-amber-100 p-3">
                <p className="text-xs font-semibold text-amber-700">
                  Payment:
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <CreditCard className="size-4 text-amber-600" />
                  <span className="text-sm text-amber-900">
                    {paymentMethods.find((m) => m.value === paymentMethod)?.label}
                  </span>
                </div>
              </div>

              <Button
                onClick={handlePlaceOrder}
                disabled={placing || !selectedAddressId}
                className="w-full gap-2 bg-amber-700 text-white hover:bg-amber-800 disabled:opacity-50"
              >
                {placing ? (
                  <>
                    <LoadingSpinner size="sm" label="" />
                    Placing Order...
                  </>
                ) : (
                  <>
                    Place Order
                    <ChevronRight className="size-4" />
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
