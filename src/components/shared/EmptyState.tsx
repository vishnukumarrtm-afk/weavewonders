import React from "react";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  className?: string;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-amber-200 bg-amber-50/50 px-6 py-16 text-center",
        className
      )}
    >
      <div className="flex size-16 items-center justify-center rounded-full bg-amber-100">
        <Icon className="size-8 text-amber-500" />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-amber-900">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-amber-600">{description}</p>

      {actionLabel && (actionHref || onAction) && (
        <div className="mt-6">
          {actionHref ? (
            <Link href={actionHref}>
              <Button className="bg-amber-700 text-white hover:bg-amber-800">
                {actionLabel}
              </Button>
            </Link>
          ) : (
            <Button
              onClick={onAction}
              className="bg-amber-700 text-white hover:bg-amber-800"
            >
              {actionLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
