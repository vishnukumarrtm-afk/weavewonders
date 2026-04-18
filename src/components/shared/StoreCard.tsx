"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Star, Package, ExternalLink, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StoreCardProps {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  banner?: string;
  rating: number;
  totalRatings: number;
  productCount: number;
  isFollowing?: boolean;
  onFollow?: (storeId: string) => void;
}

export default function StoreCard({
  id,
  name,
  slug,
  logo,
  banner,
  rating,
  totalRatings,
  productCount,
  isFollowing = false,
  onFollow,
}: StoreCardProps) {
  const handleFollow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onFollow?.(id);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="group overflow-hidden rounded-xl border border-amber-100 bg-white shadow-sm transition-shadow hover:shadow-lg"
    >
      {/* Banner */}
      <div className="relative h-28 overflow-hidden bg-linear-to-br from-amber-100 to-amber-200">
        {banner ? (
          <Image
            src={banner}
            alt={`${name} banner`}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="flex size-full items-center justify-center">
            <div className="size-16 rounded-full bg-amber-300/50" />
          </div>
        )}
      </div>

      {/* Logo */}
      <div className="relative px-4">
        <div className="-mt-8 relative z-10 inline-block">
          <div className="flex size-16 items-center justify-center overflow-hidden rounded-xl border-4 border-white bg-amber-50 shadow-md">
            {logo ? (
              <Image
                src={logo}
                alt={`${name} logo`}
                width={56}
                height={56}
                className="size-full object-cover"
              />
            ) : (
              <span className="text-xl font-bold text-amber-700">
                {name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Store Info */}
      <div className="px-4 pb-4 pt-2">
        <Link href={`/store/${slug}`}>
          <h3 className="text-base font-semibold text-amber-950 transition-colors group-hover:text-amber-700">
            {name}
          </h3>
        </Link>

        {/* Rating */}
        <div className="mt-1.5 flex items-center gap-1.5">
          <div className="flex items-center gap-0.5">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            <span className="text-sm font-medium text-amber-800">
              {rating.toFixed(1)}
            </span>
          </div>
          <span className="text-xs text-amber-400">({totalRatings} reviews)</span>
        </div>

        {/* Product Count */}
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-amber-500">
          <Package className="size-3.5" />
          <span>{productCount} Products</span>
        </div>

        {/* Actions */}
        <div className="mt-4 flex items-center gap-2">
          <Button
            onClick={handleFollow}
            variant={isFollowing ? "outline" : "default"}
            size="sm"
            className={
              isFollowing
                ? "flex-1 border-amber-300 text-amber-700 hover:bg-amber-50"
                : "flex-1 bg-amber-700 text-white hover:bg-amber-800"
            }
          >
            {isFollowing ? "Following" : "Visit Store"}
          </Button>
          <Link href={`/store/${slug}`}>
            <Button
              variant="outline"
              size="sm"
              className="border-amber-300 text-amber-700 hover:bg-amber-50"
            >
              <ExternalLink className="size-3.5" />
              <span className="sr-only">Visit Store</span>
            </Button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
