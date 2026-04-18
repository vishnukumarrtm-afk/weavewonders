import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail, MapPin, Phone, Send } from "lucide-react";

const aboutLinks = [
  { label: "Our Story", href: "/about" },
  { label: "Artisan Partners", href: "/about#artisans" },
  { label: "Weaving Heritage", href: "/about#heritage" },
  { label: "Sustainability", href: "/about#sustainability" },
  { label: "Contact Us", href: "/contact" },
];

const quickLinks = [
  { label: "All Products", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "Stores", href: "/stores" },
  { label: "New Arrivals", href: "/products?sort=newest" },
  { label: "Featured", href: "/products?featured=true" },
];

const customerServiceLinks = [
  { label: "My Account", href: "/dashboard" },
  { label: "Track Order", href: "/dashboard/my-orders" },
  { label: "Wishlist", href: "/dashboard/wishlist" },
  { label: "Contact Us", href: "/contact" },
  { label: "About", href: "/about" },
];

export default function Footer() {
  return (
    <footer className="border-t border-amber-200 bg-amber-950 text-amber-100">
      {/* Newsletter Section */}
      <div className="border-b border-amber-900 bg-amber-900">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-8 sm:flex-row sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-amber-50">
              Subscribe to Our Newsletter
            </h3>
            <p className="mt-1 text-sm text-amber-300">
              Get updates on new collections, artisan stories &amp; exclusive offers.
            </p>
          </div>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex w-full max-w-md gap-2"
          >
            <Input
              type="email"
              placeholder="Enter your email"
              className="h-10 flex-1 border-amber-700 bg-amber-800/50 text-amber-50 placeholder:text-amber-400 focus-visible:border-amber-500 focus-visible:ring-amber-500/30"
            />
            <Button
              type="submit"
              className="h-10 bg-orange-600 text-white hover:bg-orange-700"
            >
              <Send className="mr-2 size-4" />
              Subscribe
            </Button>
          </form>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* About Column */}
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-amber-300">
              About Us
            </h4>
            <div className="mb-4 flex items-center gap-2">
              <Image src="/logo.png" alt="WeaveWonders" width={40} height={40} className="rounded-lg" />
              <span className="text-lg font-bold text-amber-200">WeaveWonders</span>
            </div>
            <p className="mb-4 text-sm leading-relaxed text-amber-400">
              WeaveWonders is a curated marketplace celebrating India&apos;s
              rich handloom heritage. We connect master weavers directly with
              connoisseurs of fine textiles.
            </p>
            <ul className="space-y-2">
              {aboutLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-amber-400 transition-colors hover:text-amber-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links Column */}
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-amber-300">
              Quick Links
            </h4>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-amber-400 transition-colors hover:text-amber-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service Column */}
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-amber-300">
              Customer Service
            </h4>
            <ul className="space-y-2">
              {customerServiceLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-amber-400 transition-colors hover:text-amber-200"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info Column */}
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-amber-300">
              Contact Info
            </h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-amber-400">
                <MapPin className="mt-0.5 size-4 shrink-0 text-amber-500" />
                <span>
                  No. 158, Weaver Street,
                  <br />
                  Madurai, Tamil Nadu
                </span>
              </li>
              <li>
                <a
                  href="tel:+919965131032"
                  className="flex items-center gap-3 text-sm text-amber-400 transition-colors hover:text-amber-200"
                >
                  <Phone className="size-4 shrink-0 text-amber-500" />
                  +91 9965131032
                </a>
              </li>
              <li>
                <a
                  href="mailto:info@weavewonders.com"
                  className="flex items-center gap-3 text-sm text-amber-400 transition-colors hover:text-amber-200"
                >
                  <Mail className="size-4 shrink-0 text-amber-500" />
                  info@weavewonders.com
                </a>
              </li>
            </ul>

            {/* Social Links */}
            <div className="mt-6">
              <h5 className="mb-3 text-xs font-semibold uppercase tracking-wider text-amber-300">
                Follow Us
              </h5>
              <div className="flex items-center gap-3">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-9 items-center justify-center rounded-full bg-amber-800 text-amber-300 transition-colors hover:bg-amber-700 hover:text-amber-100"
                  aria-label="Instagram"
                >
                  <svg className="size-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                  </svg>
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-9 items-center justify-center rounded-full bg-amber-800 text-amber-300 transition-colors hover:bg-amber-700 hover:text-amber-100"
                  aria-label="Facebook"
                >
                  <svg className="size-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-9 items-center justify-center rounded-full bg-amber-800 text-amber-300 transition-colors hover:bg-amber-700 hover:text-amber-100"
                  aria-label="Twitter"
                >
                  <svg className="size-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                  </svg>
                </a>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-9 items-center justify-center rounded-full bg-amber-800 text-amber-300 transition-colors hover:bg-amber-700 hover:text-amber-100"
                  aria-label="YouTube"
                >
                  <svg className="size-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-amber-900">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 sm:flex-row">
          <p className="text-xs text-amber-500">
            &copy; {new Date().getFullYear()} WeaveWonders. All rights
            reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/privacy-policy"
              className="text-xs text-amber-500 transition-colors hover:text-amber-300"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="text-xs text-amber-500 transition-colors hover:text-amber-300"
            >
              Terms of Service
            </Link>
            <Link
              href="/sitemap"
              className="text-xs text-amber-500 transition-colors hover:text-amber-300"
            >
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
