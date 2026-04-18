"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Menu,
  Search,
  ShoppingCart,
  Heart,
  User,
  Phone,
  Mail,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "@/components/ui/avatar";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "Stores", href: "/stores" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function getDashboardPath(role: string): string {
  switch (role) {
    case "ADMIN":
      return "/admin";
    case "WORKER":
      return "/worker";
    default:
      return "/dashboard";
  }
}

export default function Header() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Top Bar */}
      <div className="bg-amber-900 text-amber-50 text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5">
          <div className="flex items-center gap-4">
            <a
              href="tel:+919965131032"
              className="flex items-center gap-1 hover:text-amber-200 transition-colors"
            >
              <Phone className="size-3" />
              <span>+91 9965131032</span>
            </a>
            <a
              href="mailto:info@weavewonders.com"
              className="hidden items-center gap-1 hover:text-amber-200 transition-colors sm:flex"
            >
              <Mail className="size-3" />
              <span>info@weavewonders.com</span>
            </a>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-200 transition-colors"
              aria-label="Instagram"
            >
              <svg className="size-3.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
              </svg>
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-200 transition-colors"
              aria-label="Facebook"
            >
              <svg className="size-3.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-amber-200 transition-colors"
              aria-label="Twitter"
            >
              <svg className="size-3.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="border-b border-amber-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          {/* Mobile Menu Button */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden text-amber-900 hover:bg-amber-50"
              >
                <Menu className="size-5" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 p-0">
              <SheetHeader className="border-b border-amber-200 bg-amber-50 px-4 py-4">
                <SheetTitle className="text-left">
                  <div className="flex items-center gap-2">
                    <Image src="/logo.png" alt="WeaveWonders" width={36} height={36} className="rounded-lg" />
                    <span
                      className="text-xl font-bold tracking-tight"
                      style={{
                        background: "linear-gradient(135deg, #92400e, #d97706)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                      }}
                    >
                      WeaveWonders
                    </span>
                  </div>
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col p-4">
                {navLinks.map((link) => (
                  <SheetClose asChild key={link.href}>
                    <Link
                      href={link.href}
                      className="rounded-md px-3 py-2.5 text-sm font-medium text-amber-900 hover:bg-amber-50 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </SheetClose>
                ))}
                <Separator className="my-3 bg-amber-200" />
                {!loading && !user && (
                  <div className="flex flex-col gap-2">
                    <SheetClose asChild>
                      <Link href="/login">
                        <Button
                          variant="outline"
                          className="w-full border-amber-300 text-amber-900 hover:bg-amber-50"
                        >
                          Sign In
                        </Button>
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link href="/register">
                        <Button className="w-full bg-amber-700 hover:bg-amber-800 text-white">
                          Create Account
                        </Button>
                      </Link>
                    </SheetClose>
                  </div>
                )}
                {!loading && user && (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-3 rounded-md bg-amber-50 px-3 py-2.5">
                      <Avatar size="sm">
                        {user.avatar && (
                          <AvatarImage src={user.avatar} alt={user.name} />
                        )}
                        <AvatarFallback className="bg-amber-200 text-amber-900 text-xs">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-amber-900">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-amber-600">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <SheetClose asChild>
                      <Link href={getDashboardPath(user.role)}>
                        <Button
                          variant="outline"
                          className="w-full border-amber-300 text-amber-900 hover:bg-amber-50"
                        >
                          <LayoutDashboard className="mr-2 size-4" />
                          Dashboard
                        </Button>
                      </Link>
                    </SheetClose>
                    <Button
                      variant="ghost"
                      className="w-full text-red-600 hover:bg-red-50 hover:text-red-700"
                      onClick={handleSignOut}
                    >
                      <LogOut className="mr-2 size-4" />
                      Sign Out
                    </Button>
                  </div>
                )}
              </nav>
            </SheetContent>
          </Sheet>

          {/* Logo */}
          <Link href="/" className="shrink-0">
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="flex items-center gap-2"
            >
              <Image src="/logo.png" alt="WeaveWonders" width={44} height={44} className="rounded-lg shadow-md" />
              <div className="hidden sm:block">
                <h1
                  className="text-lg font-bold leading-tight tracking-tight lg:text-xl"
                  style={{
                    background: "linear-gradient(135deg, #78350f, #b45309, #92400e)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  WeaveWonders
                </h1>
                <p className="text-[10px] tracking-widest text-amber-600 uppercase">
                  Yarn Delights
                </p>
              </div>
            </motion.div>
          </Link>

          {/* Search Bar - Desktop */}
          <form
            onSubmit={handleSearch}
            className="hidden flex-1 items-center justify-center md:flex"
          >
            <div className="relative w-full max-w-lg">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-amber-500" />
              <Input
                type="text"
                placeholder="Search handlooms, silk sarees, fabrics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-10 border-amber-200 bg-amber-50/50 pl-10 pr-20 text-sm placeholder:text-amber-400 focus-visible:border-amber-400 focus-visible:ring-amber-200/50"
              />
              <Button
                type="submit"
                size="sm"
                className="absolute right-1 top-1/2 -translate-y-1/2 bg-amber-700 text-white hover:bg-amber-800"
              >
                Search
              </Button>
            </div>
          </form>

          {/* Action Icons */}
          <div className="flex items-center gap-1">
            {/* Mobile Search */}
            <Link href="/products" className="md:hidden">
              <Button
                variant="ghost"
                size="icon"
                className="text-amber-800 hover:bg-amber-50"
              >
                <Search className="size-5" />
                <span className="sr-only">Search</span>
              </Button>
            </Link>

            {!loading && user ? (
              <div className="flex items-center gap-1">
                <Link href={getDashboardPath(user.role)}>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-amber-800 hover:bg-amber-50"
                  >
                    <User className="size-5" />
                    <span className="sr-only">Dashboard</span>
                  </Button>
                </Link>
              </div>
            ) : (
              !loading && (
                <Link href="/login">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-amber-800 hover:bg-amber-50"
                  >
                    <User className="size-5" />
                    <span className="sr-only">Sign in</span>
                  </Button>
                </Link>
              )
            )}

            <Link href="/dashboard/wishlist">
              <Button
                variant="ghost"
                size="icon"
                className="relative text-amber-800 hover:bg-amber-50"
              >
                <Heart className="size-5" />
                <span className="sr-only">Wishlist</span>
              </Button>
            </Link>

            <Link href="/dashboard/cart">
              <Button
                variant="ghost"
                size="icon"
                className="relative text-amber-800 hover:bg-amber-50"
              >
                <ShoppingCart className="size-5" />
                <span className="sr-only">Cart</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Navigation Bar - Desktop */}
      <nav className="hidden border-b border-amber-100 bg-amber-50/80 backdrop-blur-sm lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-1 px-4 py-0">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="relative px-4 py-2.5 text-sm font-medium text-amber-900 transition-colors hover:text-amber-700"
            >
              <motion.span
                whileHover={{ y: -1 }}
                className="inline-block"
              >
                {link.label}
              </motion.span>
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
