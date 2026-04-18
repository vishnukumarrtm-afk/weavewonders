"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Mail, Lock, LogIn, Eye, EyeOff, Hammer, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export default function WorkerLoginPage() {
  const router = useRouter();
  const { user, loading: authLoading, signIn, signOut } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      if (user.role === "WORKER") {
        router.replace("/worker");
      }
    }
  }, [authLoading, user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }
    if (!password) {
      toast.error("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      // After signIn, the user state updates asynchronously, so we re-fetch from context.
      // We'll use a small delay to let the auth state settle, then check role via effect.
      // Instead, fetch user info right after sign in by reading updated context.
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Sign in failed. Please try again.";
      if (message.includes("user-not-found") || message.includes("wrong-password") || message.includes("invalid-credential")) {
        toast.error("Invalid email or password.");
      } else if (message.includes("too-many-requests")) {
        toast.error("Too many attempts. Please try again later.");
      } else {
        toast.error(message);
      }
      setSubmitting(false);
    }
  };

  // Role-check effect: runs when user changes after sign-in
  useEffect(() => {
    if (submitting && user) {
      if (user.role === "WORKER") {
        toast.success("Welcome back, Worker!");
        router.push("/worker");
      } else {
        toast.error("Access denied. This login is for Worker accounts only.");
        signOut();
        setSubmitting(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-amber-50">
        <LoadingSpinner size="lg" label="Loading..." />
      </div>
    );
  }

  if (user && user.role === "WORKER") return null;

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50">
        <div className="mx-auto flex min-h-[calc(100vh-80px)] max-w-7xl flex-col lg:flex-row">
          {/* Left — Brand Panel */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="relative hidden flex-1 flex-col justify-center overflow-hidden bg-gradient-to-br from-amber-700 via-amber-800 to-amber-900 p-12 text-amber-50 lg:flex"
          >
            <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-amber-600/20" />
            <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-amber-500/15" />

            <div className="relative z-10">
              <div className="mb-4 flex size-14 items-center justify-center rounded-xl bg-amber-600/40">
                <Hammer className="size-7" />
              </div>
              <h1 className="text-4xl font-bold leading-tight tracking-tight">
                Worker Portal
              </h1>
              <p className="mt-2 text-lg text-amber-200">
                WeaveWonders — Artisan & Seller Access
              </p>

              <Separator className="my-8 bg-amber-600/50" />

              <div className="space-y-5">
                <BulletPoint text="Manage your product listings and inventory" />
                <BulletPoint text="Track orders and fulfillment status" />
                <BulletPoint text="View earnings and request withdrawals" />
                <BulletPoint text="Connect directly with customers" />
              </div>

              <p className="mt-10 text-sm text-amber-300/80">
                Empowering artisans to reach buyers everywhere.
              </p>
            </div>
          </motion.div>

          {/* Right — Form */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="flex flex-1 items-center justify-center px-6 py-12"
          >
            <div className="w-full max-w-md">
              <div className="mb-6 lg:hidden">
                <Link
                  href="/login"
                  className="mb-4 inline-flex items-center text-sm text-amber-700 hover:text-amber-900"
                >
                  <ArrowLeft className="mr-1 size-4" />
                  Back to User Login
                </Link>
                <h1 className="text-2xl font-bold text-amber-900">Worker Login</h1>
                <p className="text-sm text-amber-600">WeaveWonders</p>
              </div>

              <div className="rounded-2xl border border-amber-200/60 bg-white/80 p-8 shadow-xl backdrop-blur-sm">
                <div className="hidden lg:block">
                  <Link
                    href="/login"
                    className="mb-4 inline-flex items-center text-sm text-amber-700 hover:text-amber-900"
                  >
                    <ArrowLeft className="mr-1 size-4" />
                    Back to User Login
                  </Link>
                </div>

                <h2 className="text-2xl font-bold text-amber-950">Worker Sign In</h2>
                <p className="mt-1 text-sm text-amber-700">
                  Access your seller dashboard and manage your store.
                </p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  {/* Email */}
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-amber-900">
                      Email Address
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-amber-500" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="worker@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="border-amber-200 bg-amber-50/50 pl-10 focus-visible:ring-amber-500"
                        autoComplete="email"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-amber-900">
                      Password
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-amber-500" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="border-amber-200 bg-amber-50/50 pl-10 pr-10 focus-visible:ring-amber-500"
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-500 hover:text-amber-700"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Submit */}
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-amber-700 text-white hover:bg-amber-800 disabled:opacity-60"
                  >
                    {submitting ? (
                      <span className="flex items-center gap-2">
                        <LoadingSpinner size="sm" label="" />
                        Signing In…
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <LogIn className="size-4" />
                        Sign In as Worker
                      </span>
                    )}
                  </Button>
                </form>

                {/* Register link */}
                <p className="mt-6 text-center text-sm text-amber-700">
                  Want to sell on our platform?{" "}
                  <Link
                    href="/register/worker"
                    className="font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-700"
                  >
                    Register as Worker
                  </Link>
                </p>

                <Separator className="my-6 bg-amber-200/50" />

                <p className="text-center text-xs text-amber-500">
                  Only accounts with the <strong>Worker</strong> role can access the seller
                  dashboard. If you are a customer,{" "}
                  <Link href="/login" className="underline hover:text-amber-700">
                    sign in here
                  </Link>
                  .
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function BulletPoint({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-1.5 block size-2 shrink-0 rounded-full bg-amber-400" />
      <p className="text-amber-200">{text}</p>
    </div>
  );
}
