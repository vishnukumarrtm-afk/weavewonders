"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  Camera,
  Lock,
  Save,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/lib/auth-context";
import { getInitials } from "@/lib/helpers";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setPhone(user.phone || "");
    }
  }, [user]);

  const handleSaveProfile = async () => {
    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.id,
          name: name.trim(),
          phone: phone.trim() || null,
        }),
      });
      if (res.ok) {
        await refreshUser();
        toast.success("Profile updated successfully");
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to update profile");
      }
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handleChooseAvatar = () => {
    fileInputRef.current?.click();
  };

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          resolve(reader.result);
        } else {
          reject(new Error("Unable to read file"));
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });

  const handleAvatarFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }

    setAvatarUploading(true);
    try {
      const avatarDataUrl = await readFileAsDataUrl(file);
      const res = await fetch("/api/auth/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.id,
          avatar: avatarDataUrl,
        }),
      });

      if (res.ok) {
        await refreshUser();
        toast.success("Profile image updated successfully");
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to update profile image");
      }
    } catch {
      toast.error("Failed to upload profile image");
    } finally {
      setAvatarUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    setChangingPassword(true);
    try {
      // Firebase password change is handled on the client via reauthentication
      const { EmailAuthProvider, reauthenticateWithCredential, updatePassword } =
        await import("firebase/auth");
      const { getFirebaseAuth: getFbAuth } = await import("@/lib/firebase");
      const auth = getFbAuth();
      const currentUser = auth?.currentUser;

      if (!currentUser || !currentUser.email) {
        toast.error("User not found. Please re-login.");
        return;
      }

      const credential = EmailAuthProvider.credential(
        currentUser.email,
        currentPassword
      );
      await reauthenticateWithCredential(currentUser, credential);
      await updatePassword(currentUser, newPassword);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password changed successfully");
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to change password";
      if (message.includes("wrong-password") || message.includes("invalid-credential")) {
        toast.error("Current password is incorrect");
      } else {
        toast.error(message);
      }
    } finally {
      setChangingPassword(false);
    }
  };

  if (!user) {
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
      className="mx-auto max-w-2xl space-y-6"
    >
      <motion.h1
        variants={itemVariants}
        className="text-2xl font-bold text-amber-900 md:text-3xl"
      >
        My Profile
      </motion.h1>

      {/* Profile Header */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardContent className="flex flex-col items-center gap-4 p-6 sm:flex-row">
            <div className="relative">
              <Avatar className="size-20 border-4 border-amber-100">
                {user.avatar ? (
                  <AvatarImage src={user.avatar} alt={user.name} />
                ) : null}
                <AvatarFallback className="bg-amber-100 text-xl font-semibold text-amber-800">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <button
                type="button"
                onClick={handleChooseAvatar}
                className="absolute -bottom-1 -right-1 flex size-7 items-center justify-center rounded-full border-2 border-white bg-amber-700 text-white shadow-sm transition-colors hover:bg-amber-800"
                title="Change photo"
              >
                {avatarUploading ? (
                  <span className="text-xs">...</span>
                ) : (
                  <Camera className="size-3.5" />
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarFileChange}
              />
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-lg font-bold text-amber-900">{user.name}</h2>
              <p className="text-sm text-amber-500">{user.email}</p>
              <p className="mt-0.5 text-xs text-amber-400 capitalize">
                {user.role.toLowerCase()} account
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Profile Details */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg text-amber-900">
              <User className="size-5" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-sm text-amber-700">Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-amber-400" />
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="border-amber-200 pl-10 focus-visible:ring-amber-500"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm text-amber-700">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-amber-400" />
                <Input
                  value={email}
                  disabled
                  className="border-amber-200 bg-amber-50/50 pl-10 text-amber-500"
                />
              </div>
              <p className="text-xs text-amber-400">
                Email cannot be changed
              </p>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm text-amber-700">Phone</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-amber-400" />
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Your phone number"
                  className="border-amber-200 pl-10 focus-visible:ring-amber-500"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                onClick={handleSaveProfile}
                disabled={loading}
                className="gap-2 bg-amber-700 text-white hover:bg-amber-800"
              >
                {loading ? (
                  <>
                    <LoadingSpinner size="sm" label="" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="size-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Change Password */}
      <motion.div variants={itemVariants}>
        <Card className="border-amber-100 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg text-amber-900">
              <Lock className="size-5" />
              Change Password
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-sm text-amber-700">
                Current Password
              </Label>
              <Input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="border-amber-200 focus-visible:ring-amber-500"
              />
            </div>

            <Separator className="bg-amber-100" />

            <div className="space-y-1.5">
              <Label className="text-sm text-amber-700">New Password</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="border-amber-200 focus-visible:ring-amber-500"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm text-amber-700">
                Confirm New Password
              </Label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="border-amber-200 focus-visible:ring-amber-500"
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button
                onClick={handleChangePassword}
                disabled={changingPassword}
                variant="outline"
                className="gap-2 border-amber-200 text-amber-700 hover:bg-amber-50"
              >
                {changingPassword ? (
                  <>
                    <LoadingSpinner size="sm" label="" />
                    Changing...
                  </>
                ) : (
                  <>
                    <Lock className="size-4" />
                    Change Password
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
