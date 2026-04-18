"use client";

import React, { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingStarsProps {
  rating: number;
  maxStars?: number;
  size?: "sm" | "md" | "lg";
  interactive?: boolean;
  onRatingChange?: (rating: number) => void;
  className?: string;
  showValue?: boolean;
}

const sizeClasses = {
  sm: "size-3",
  md: "size-4",
  lg: "size-5",
};

export default function RatingStars({
  rating,
  maxStars = 5,
  size = "md",
  interactive = false,
  onRatingChange,
  className = "",
  showValue = false,
}: RatingStarsProps) {
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedRating, setSelectedRating] = useState(rating);

  const displayRating = interactive
    ? hoverRating || selectedRating
    : rating;

  const handleClick = (starIndex: number) => {
    if (!interactive) return;
    setSelectedRating(starIndex);
    onRatingChange?.(starIndex);
  };

  const handleMouseEnter = (starIndex: number) => {
    if (!interactive) return;
    setHoverRating(starIndex);
  };

  const handleMouseLeave = () => {
    if (!interactive) return;
    setHoverRating(0);
  };

  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      {Array.from({ length: maxStars }).map((_, index) => {
        const starIndex = index + 1;
        const fillPercentage = Math.min(
          Math.max(displayRating - index, 0),
          1
        );

        const Wrapper: React.ElementType = interactive ? "button" : "span";
        const commonProps = {
          className: cn(
            "inline-flex items-center justify-center p-0 border-0 bg-transparent",
            interactive && "cursor-pointer hover:scale-110 transition-transform",
            !interactive && "cursor-default"
          ),
          "aria-label": `${starIndex} star${starIndex > 1 ? "s" : ""}`,
          ...(interactive
            ? {
                type: "button",
                onClick: () => handleClick(starIndex),
                onMouseEnter: () => handleMouseEnter(starIndex),
                onMouseLeave: handleMouseLeave,
              }
            : {}),
        } as React.ComponentPropsWithoutRef<typeof Wrapper>;

        if (fillPercentage >= 1) {
          return (
            <Wrapper key={index} {...commonProps}>
              <Star
                className={cn(
                  sizeClasses[size],
                  "fill-amber-400 text-amber-400"
                )}
              />
            </Wrapper>
          );
        }

        if (fillPercentage > 0) {
          return (
            <Wrapper
              key={index}
              {...commonProps}
              className={cn(
                commonProps.className,
                "relative inline-flex items-center justify-center"
              )}
            >
              <Star className={cn(sizeClasses[size], "text-amber-200")} />
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fillPercentage * 100}%` }}
              >
                <Star
                  className={cn(
                    sizeClasses[size],
                    "fill-amber-400 text-amber-400"
                  )}
                />
              </div>
            </Wrapper>
          );
        }

        return (
          <Wrapper key={index} {...commonProps}>
            <Star className={cn(sizeClasses[size], "text-amber-200")} />
          </Wrapper>
        );
      })}

      {showValue && (
        <span className="ml-1 text-sm font-medium text-amber-700">
          {displayRating.toFixed(1)}
        </span>
      )}
    </div>
  );
}
