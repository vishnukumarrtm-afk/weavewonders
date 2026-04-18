"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}

const sizeMap = {
  sm: "size-6",
  md: "size-10",
  lg: "size-16",
};

const borderSizeMap = {
  sm: "border-2",
  md: "border-3",
  lg: "border-4",
};

export default function LoadingSpinner({
  size = "md",
  className = "",
  label = "Loading...",
}: LoadingSpinnerProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3",
        className
      )}
      role="status"
      aria-label={label}
    >
      <motion.div
        className={cn(
          sizeMap[size],
          borderSizeMap[size],
          "rounded-full border-amber-200 border-t-amber-700"
        )}
        animate={{ rotate: 360 }}
        transition={{
          duration: 0.8,
          repeat: Infinity,
          ease: "linear",
        }}
      />
      {label && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-sm text-amber-600"
        >
          {label}
        </motion.p>
      )}
    </div>
  );
}
