"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  User,
  Phone,
  Check,
  X,
  BadgeIndianRupee,
  Globe,
  TrendingUp,
  Handshake,
  ArrowLeft,
} from "lucide-react";
import toast from "react-hot-toast";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";

/* ------------------------------------------------------------------ */
/*  Password strength                                                  */
/* ------------------------------------------------------------------ */
interface PasswordCheck {
  label: string;
  met: boolean;
}

function usePasswordStrength(password: string) {
  return useMemo(() => {
    const checks: PasswordCheck[] = [
      { label: "At least 8 characters", met: password.length >= 8 },
      { label: "Uppercase letter", met: /[A-Z]/.test(password) },
      { label: "Lowercase letter", met: /[a-z]/.test(password) },
      { label: "Contains a number", met: /\d/.test(password) },
    ];
    const score = checks.filter((c) => c.met).length;
    const map: Record<number, { color: string; text: string }> = {
      0: { color: "bg-gray-300", text: "" },
      1: { color: "bg-red-500", text: "Weak" },
      2: { color: "bg-orange-500", text: "Fair" },
      3: { color: "bg-amber-500", text: "Good" },
      4: { color: "bg-green-500", text: "Strong" },
    };
    return { checks, score, ...map[score] };
  }, [password]);
}

/* ------------------------------------------------------------------ */
/*  Benefits data                                                      */
/* ------------------------------------------------------------------ */
const benefits = [
  {
    icon: <Globe className="size-5" />,
    title: "Reach Millions",
    desc: "Your handloom creations showcased to buyers across India and beyond.",
  },
  {
    icon: <BadgeIndianRupee className="size-5" />,
    title: "Fair Earnings",
    desc: "Competitive commission rates that value your craftsmanship.",
  },
  {
    icon: <TrendingUp className="size-5" />,
    title: "Growth Tools",
    desc: "Analytics, promotions, and insights to grow your business.",
  },
  {
    icon: <Handshake className="size-5" />,
    title: "Dedicated Support",
    desc: "A partner team to help you succeed at every step.",
  },
];

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function WorkerRegisterPage() {
  const router = useRouter();
  const { user, loading: authLoading, signUp } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const strength = usePasswordStrength(password);

  useEffect(() => {
    if (!authLoading && user) {
      if (user.role === "WORKER") {
        router.replace("/worker");
      }
    }
  }, [authLoading, user, router]);

  const validate = (): boolean => {
    if (!name.trim()) {
      toast.error("Please enter your full name.");
      return false;
    }
    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return false;
    }
    if (!phone.trim()) {
      toast.error("Please enter your phone number.");
      return false;
    }
    if (!/^\+?\d{7,15}$/.test(phone.replace(/[\s-]/g, ""))) {
      toast.error("Please enter a valid phone number.");
      return false;
    }
    if (strength.score < 3) {
      toast.error("Please choose a stronger password.");
      return false;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return false;
    }
    if (!agreed) {
      toast.error("Please accept the Terms & Conditions.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await signUp(email.trim(), password, name.trim(), "WORKER");
      toast.success("Welcome! Your worker account has been created.");
      router.push("/worker");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Registration failed.";
      if (message.includes("email-already-in-use")) {
        toast.error("This email is already registered. Try signing in.");
      } else if (message.includes("weak-password")) {
        toast.error("Password is too weak.");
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

  if (user && user.role === "WORKER") return null;

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50">
        <div className="mx-auto flex min-h-[calc(100vh-80px)] max-w-7xl flex-col lg:flex-row">
          {/* Left — Why Sell Panel */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="relative hidden flex-1 flex-col justify-center overflow-hidden bg-gradient-to-br from-amber-700 via-amber-800 to-amber-900 p-12 text-amber-50 lg:flex"
          >
            <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-amber-600/20" />
            <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-amber-500/15" />

            <div className="relative z-10">
              <h2 className="text-3xl font-bold leading-tight tracking-tight">
                Why Sell on
                <br />
                WeaveWonders?
              </h2>
              <p className="mt-3 text-amber-200">
                Join hundreds of artisans and weavers already thriving on our
                marketplace.
              </p>

              <Separator className="my-8 bg-amber-600/50" />

              <div className="space-y-6">
                {benefits.map((b) => (
                  <div key={b.title} className="flex items-start gap-4">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-amber-600/40">
                      {b.icon}
                    </div>
                    <div>
                      <p className="font-semibold">{b.title}</p>
                      <p className="text-sm text-amber-300">{b.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <p className="mt-10 text-sm text-amber-300/80">
                &ldquo;WeaveWonders gave my family&apos;s weaving
                tradition a new lease of life.&rdquo;
              </p>
            </div>
          </motion.div>

          {/* Right — Register Form */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="flex flex-1 items-center justify-center px-6 py-12"
          >
            <div className="w-full max-w-md">
              <div className="mb-6 lg:hidden">
                <Link
                  href="/register"
                  className="mb-4 inline-flex items-center text-sm text-amber-700 hover:text-amber-900"
                >
                  <ArrowLeft className="mr-1 size-4" />
                  Customer Registration
                </Link>
                <h1 className="text-2xl font-bold text-amber-900">
                  Become a Seller
                </h1>
                <p className="text-sm text-amber-600">WeaveWonders</p>
              </div>

              <div className="rounded-2xl border border-amber-200/60 bg-white/80 p-8 shadow-xl backdrop-blur-sm">
                <div className="hidden lg:block">
                  <Link
                    href="/register"
                    className="mb-4 inline-flex items-center text-sm text-amber-700 hover:text-amber-900"
                  >
                    <ArrowLeft className="mr-1 size-4" />
                    Customer Registration
                  </Link>
                </div>

                <h2 className="text-2xl font-bold text-amber-950">
                  Worker Registration
                </h2>
                <p className="mt-1 text-sm text-amber-700">
                  Create a seller account and start listing your handloom
                  products.
                </p>

                {/* Mobile benefits */}
                <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 lg:hidden">
                  <p className="mb-2 text-sm font-semibold text-amber-900">
                    Why Sell on WeaveWonders?
                  </p>
                  <ul className="space-y-1">
                    {benefits.map((b) => (
                      <li
                        key={b.title}
                        className="flex items-center gap-2 text-xs text-amber-700"
                      >
                        <Check className="size-3 text-amber-600" />
                        {b.title} — {b.desc}
                      </li>
                    ))}
                  </ul>
                </div>

                <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                  {/* Full Name */}
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-amber-900">
                      Full Name
                    </Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-amber-500" />
                      <Input
                        id="name"
                        type="text"
                        placeholder="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="border-amber-200 bg-amber-50/50 pl-10 focus-visible:ring-amber-500"
                        autoComplete="name"
                      />
                    </div>
                  </div>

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

                  {/* Phone */}
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-amber-900">
                      Phone Number
                    </Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-amber-500" />
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="border-amber-200 bg-amber-50/50 pl-10 focus-visible:ring-amber-500"
                        autoComplete="tel"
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
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-500 hover:text-amber-700"
                        tabIndex={-1}
                      >
                        {showPassword ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>

                    {/* Strength meter */}
                    {password.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="space-y-2 pt-1"
                      >
                        <div className="flex items-center gap-2">
                          <div className="flex flex-1 gap-1">
                            {[1, 2, 3, 4].map((i) => (
                              <div
                                key={i}
                                className={`h-1.5 flex-1 rounded-full transition-colors ${
                                  i <= strength.score ? strength.color : "bg-gray-200"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-xs font-medium text-amber-700">
                            {strength.text}
                          </span>
                        </div>
                        <ul className="grid grid-cols-2 gap-x-2 gap-y-1">
                          {strength.checks.map((c) => (
                            <li
                              key={c.label}
                              className={`flex items-center gap-1 text-xs ${
                                c.met ? "text-green-600" : "text-gray-400"
                              }`}
                            >
                              {c.met ? (
                                <Check className="size-3" />
                              ) : (
                                <X className="size-3" />
                              )}
                              {c.label}
                            </li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-amber-900">
                      Confirm Password
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-amber-500" />
                      <Input
                        id="confirmPassword"
                        type={showConfirm ? "text" : "password"}
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="border-amber-200 bg-amber-50/50 pl-10 pr-10 focus-visible:ring-amber-500"
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm(!showConfirm)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-500 hover:text-amber-700"
                        tabIndex={-1}
                      >
                        {showConfirm ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
                    {confirmPassword.length > 0 &&
                      password !== confirmPassword && (
                        <p className="text-xs text-red-500">
                          Passwords do not match.
                        </p>
                      )}
                  </div>

                  {/* Terms */}
                  <div className="flex items-start gap-2">
                    <Checkbox
                      id="terms"
                      checked={agreed}
                      onCheckedChange={(v) => setAgreed(v === true)}
                      className="mt-0.5 border-amber-400 data-[state=checked]:bg-amber-700 data-[state=checked]:border-amber-700"
                    />
                    <Label
                      htmlFor="terms"
                      className="text-sm leading-snug text-amber-800"
                    >
                      I agree to the{" "}
                      <Link href="/terms" className="underline hover:text-amber-600">
                        Terms &amp; Conditions
                      </Link>{" "}
                      and{" "}
                      <Link
                        href="/seller-agreement"
                        className="underline hover:text-amber-600"
                      >
                        Seller Agreement
                      </Link>
                      .
                    </Label>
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
                        Creating Account…
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <UserPlus className="size-4" />
                        Create Worker Account
                      </span>
                    )}
                  </Button>
                </form>

                <p className="mt-6 text-center text-sm text-amber-700">
                  Already have a worker account?{" "}
                  <Link
                    href="/login/worker"
                    className="font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-700"
                  >
                    Sign In
                  </Link>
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
