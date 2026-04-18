"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Mail, Lock, LogIn, Eye, EyeOff, ShieldCheck, Store, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading: authLoading, signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace("/dashboard");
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
      toast.success("Welcome back!");
      router.push("/dashboard");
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
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-amber-50">
        <LoadingSpinner size="lg" label="Loading..." />
      </div>
    );
  }

  if (user) return null;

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
            className="relative hidden flex-1 flex-col justify-center overflow-hidden bg-gradient-to-br from-amber-800 via-amber-900 to-amber-950 p-12 text-amber-50 lg:flex"
          >
            {/* Decorative circles */}
            <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-amber-700/20" />
            <div className="absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-amber-600/15" />

            <div className="relative z-10">
              <Image src="/logo.png" alt="WeaveWonders" width={80} height={80} className="rounded-xl mb-4" />
              <h1 className="text-4xl font-bold leading-tight tracking-tight">
                WeaveWonders
              </h1>
              <p className="mt-2 text-lg text-amber-200">
                Handloom Heritage Marketplace
              </p>

              <Separator className="my-8 bg-amber-700/50" />

              <div className="space-y-6">
                <Feature
                  icon={<Sparkles className="size-5" />}
                  title="Authentic Handloom"
                  desc="Directly sourced from master weavers across India."
                />
                <Feature
                  icon={<Store className="size-5" />}
                  title="Trusted Stores"
                  desc="Shop from verified artisan stores with confidence."
                />
                <Feature
                  icon={<ShieldCheck className="size-5" />}
                  title="Secure Shopping"
                  desc="Your data and payments are always safe with us."
                />
              </div>

              <p className="mt-10 text-sm text-amber-300/80">
                &ldquo;Weaving tradition into the fabric of modern life.&rdquo;
              </p>
            </div>
          </motion.div>

          {/* Right — Login Form */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="flex flex-1 items-center justify-center px-6 py-12"
          >
            <div className="w-full max-w-md">
              {/* Mobile brand */}
              <div className="mb-6 text-center lg:hidden">
                <Image src="/logo.png" alt="WeaveWonders" width={48} height={48} className="rounded-lg mx-auto mb-2" />
                <h1 className="text-2xl font-bold text-amber-900">
                  WeaveWonders
                </h1>
                <p className="text-sm text-amber-600">Handloom Heritage Marketplace</p>
              </div>

              <div className="rounded-2xl border border-amber-200/60 bg-white/80 p-8 shadow-xl backdrop-blur-sm">
                <h2 className="text-2xl font-bold text-amber-950">Welcome Back</h2>
                <p className="mt-1 text-sm text-amber-700">
                  Sign in to your account to continue shopping.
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
                        placeholder="you@example.com"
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
                        Sign In
                      </span>
                    )}
                  </Button>
                </form>

                {/* Register link */}
                <p className="mt-6 text-center text-sm text-amber-700">
                  Don&apos;t have an account?{" "}
                  <Link
                    href="/register"
                    className="font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-700"
                  >
                    Create one
                  </Link>
                </p>

                <Separator className="my-6 bg-amber-200/50" />

                {/* Role login links */}
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link href="/login/worker" className="flex-1">
                    <Button
                      variant="outline"
                      className="w-full border-amber-300 text-amber-800 hover:bg-amber-100"
                    >
                      <Store className="mr-2 size-4" />
                      Worker Login
                    </Button>
                  </Link>
                  <Link href="/login/admin" className="flex-1">
                    <Button
                      variant="outline"
                      className="w-full border-amber-300 text-amber-800 hover:bg-amber-100"
                    >
                      <ShieldCheck className="mr-2 size-4" />
                      Admin Login
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </>
  );
}

/* ---- helper ---- */
function Feature({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-amber-700/40">
        {icon}
      </div>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-amber-300">{desc}</p>
      </div>
    </div>
  );
}
