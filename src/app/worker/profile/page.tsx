"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  UserCircle,
  Save,
  Mail,
  Phone,
  Lock,
  Landmark,
  Eye,
  EyeOff,
  Shield,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { getInitials } from "@/lib/helpers";
import {
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";

interface WorkerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  worker: {
    id: string;
    bankName: string;
    bankAccount: string;
    bankIfsc: string;
  };
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function WorkerProfilePage() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState<WorkerProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Personal details form
  const [personalForm, setPersonalForm] = useState({
    name: "",
    phone: "",
  });
  const [savingPersonal, setSavingPersonal] = useState(false);

  // Bank details form
  const [bankForm, setBankForm] = useState({
    bankName: "",
    bankAccount: "",
    bankIfsc: "",
  });
  const [savingBank, setSavingBank] = useState(false);

  // Password form
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const fetchProfile = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/auth/me?uid=${user.firebaseUid}`);
      if (res.ok) {
        const data = await res.json();
        const p = data.data;
        setProfile(p);
        setPersonalForm({
          name: p.name || "",
          phone: p.phone || "",
        });
        if (p.worker) {
          setBankForm({
            bankName: p.worker.bankName || "",
            bankAccount: p.worker.bankAccount || "",
            bankIfsc: p.worker.bankIfsc || "",
          });
        }
      }
    } catch (error) {
      console.error("Failed to fetch profile:", error);
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleSavePersonal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!personalForm.name.trim()) {
      toast.error("Name is required");
      return;
    }
    if (!user) return;
    setSavingPersonal(true);
    try {
      const res = await fetch(`/api/auth/me?uid=${user.firebaseUid}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: personalForm.name,
          phone: personalForm.phone,
        }),
      });
      if (res.ok) {
        toast.success("Profile updated successfully!");
        await refreshUser();
        await fetchProfile();
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to update profile");
      }
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setSavingPersonal(false);
    }
  };

  const handleSaveBank = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.worker) return;
    setSavingBank(true);
    try {
      const res = await fetch(`/api/workers/${profile.worker.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bankForm),
      });
      if (res.ok) {
        toast.success("Bank details updated!");
        await fetchProfile();
      } else {
        toast.error("Failed to update bank details");
      }
    } catch {
      toast.error("Failed to update bank details");
    } finally {
      setSavingBank(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordForm.currentPassword) {
      toast.error("Please enter your current password");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    const firebaseUser = getFirebaseAuth()?.currentUser;
    if (!firebaseUser || !firebaseUser.email) {
      toast.error("Not authenticated");
      return;
    }

    setSavingPassword(true);
    try {
      // Re-authenticate
      const credential = EmailAuthProvider.credential(
        firebaseUser.email,
        passwordForm.currentPassword
      );
      await reauthenticateWithCredential(firebaseUser, credential);

      // Update password
      await updatePassword(firebaseUser, passwordForm.newPassword);

      toast.success("Password changed successfully!");
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error: unknown) {
      const firebaseError = error as { code?: string };
      if (firebaseError.code === "auth/wrong-password") {
        toast.error("Current password is incorrect");
      } else if (firebaseError.code === "auth/weak-password") {
        toast.error("New password is too weak");
      } else {
        toast.error("Failed to change password. Please try again.");
      }
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-amber-900">Profile</h1>
        <Card className="border-amber-100">
          <CardContent className="p-8 text-center">
            <p className="text-amber-600">Failed to load profile data.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 max-w-3xl"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold text-amber-900">Profile</h1>
        <p className="text-amber-600">
          Manage your personal information and account settings
        </p>
      </motion.div>

      {/* Avatar & Info Card */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <Avatar className="size-16">
                {profile.avatar && (
                  <AvatarImage src={profile.avatar} alt={profile.name} />
                )}
                <AvatarFallback className="bg-amber-100 text-amber-800 text-xl font-semibold">
                  {getInitials(profile.name)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-lg font-semibold text-amber-900">
                  {profile.name}
                </h2>
                <p className="text-sm text-amber-600">{profile.email}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Shield className="size-3 text-amber-500" />
                  <span className="text-xs text-amber-500 capitalize">
                    Store Owner / Weaver
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Personal Details */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg font-semibold text-amber-900">
              <UserCircle className="size-5" />
              Personal Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSavePersonal} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="profileName" className="text-amber-800">
                    Full Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="profileName"
                    value={personalForm.name}
                    onChange={(e) =>
                      setPersonalForm({
                        ...personalForm,
                        name: e.target.value,
                      })
                    }
                    className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-amber-800">Email</Label>
                  <div className="flex items-center gap-2 rounded-md border border-amber-100 bg-amber-50/50 px-3 py-2">
                    <Mail className="size-4 text-amber-400" />
                    <span className="text-sm text-amber-600">
                      {profile.email}
                    </span>
                  </div>
                  <p className="text-xs text-amber-400">
                    Email cannot be changed
                  </p>
                </div>
              </div>

              <div className="space-y-2 max-w-sm">
                <Label htmlFor="profilePhone" className="text-amber-800">
                  Phone Number
                </Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-amber-400" />
                  <Input
                    id="profilePhone"
                    value={personalForm.phone}
                    onChange={(e) =>
                      setPersonalForm({
                        ...personalForm,
                        phone: e.target.value,
                      })
                    }
                    placeholder="+91 9876543210"
                    className="pl-9 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={savingPersonal}
                className="bg-amber-700 text-white hover:bg-amber-800"
              >
                {savingPersonal ? (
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
            </form>
          </CardContent>
        </Card>
      </motion.div>

      {/* Bank Details */}
      <motion.div variants={itemVariants}>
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
                  <Label htmlFor="bankName" className="text-amber-800">
                    Bank Name
                  </Label>
                  <Input
                    id="bankName"
                    value={bankForm.bankName}
                    onChange={(e) =>
                      setBankForm({ ...bankForm, bankName: e.target.value })
                    }
                    placeholder="e.g., State Bank of India"
                    className="border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bankAccount" className="text-amber-800">
                    Account Number
                  </Label>
                  <Input
                    id="bankAccount"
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
                  <Label htmlFor="bankIfsc" className="text-amber-800">
                    IFSC Code
                  </Label>
                  <Input
                    id="bankIfsc"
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

      {/* Change Password */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg font-semibold text-amber-900">
              <Lock className="size-5" />
              Change Password
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div className="space-y-2 max-w-sm">
                <Label htmlFor="currentPassword" className="text-amber-800">
                  Current Password
                </Label>
                <div className="relative">
                  <Input
                    id="currentPassword"
                    type={showCurrentPassword ? "text" : "password"}
                    value={passwordForm.currentPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        currentPassword: e.target.value,
                      })
                    }
                    placeholder="Enter current password"
                    className="pr-10 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowCurrentPassword(!showCurrentPassword)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-400 hover:text-amber-600"
                  >
                    {showCurrentPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 max-w-2xl">
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-amber-800">
                    New Password
                  </Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          newPassword: e.target.value,
                        })
                      }
                      placeholder="At least 6 characters"
                      className="pr-10 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-400 hover:text-amber-600"
                    >
                      {showNewPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-amber-800">
                    Confirm New Password
                  </Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm({
                          ...passwordForm,
                          confirmPassword: e.target.value,
                        })
                      }
                      placeholder="Re-enter new password"
                      className="pr-10 border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-400 hover:text-amber-600"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                disabled={savingPassword}
                className="bg-amber-700 text-white hover:bg-amber-800"
              >
                {savingPassword ? (
                  <>
                    <LoadingSpinner size="sm" label="" className="mr-2" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Lock className="mr-1 size-4" />
                    Change Password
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
