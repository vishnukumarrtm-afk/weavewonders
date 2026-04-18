"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Menu } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import DashboardSidebar from "@/components/layout/DashboardSidebar";
import LoadingSpinner from "@/components/shared/LoadingSpinner";

interface DashboardLayoutProps {
  role: "USER" | "WORKER" | "ADMIN";
  children: React.ReactNode;
}

export default function DashboardLayout({ role, children }: DashboardLayoutProps) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
      return;
    }
    if (!loading && user) {
      // Admin and Worker dashboards are restricted to their roles
      // User dashboard (/dashboard) is accessible by all authenticated users
      if (role !== "USER" && user.role !== role) {
        switch (user.role) {
          case "ADMIN":
            router.replace("/admin");
            break;
          case "WORKER":
            router.replace("/worker");
            break;
          default:
            router.replace("/dashboard");
            break;
        }
      }
    }
  }, [loading, user, role, router]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user || (role !== "USER" && user.role !== role)) {
    return null;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-amber-50/30">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <DashboardSidebar
          role={role}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {/* Mobile Sidebar */}
      <Sheet open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation</SheetTitle>
          </SheetHeader>
          <DashboardSidebar role={role} />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile Top Bar */}
        <div className="flex items-center justify-between border-b border-amber-200 bg-white px-4 py-3 lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileSidebarOpen(true)}
            className="text-amber-800 hover:bg-amber-50"
          >
            <Menu className="size-5" />
            <span className="sr-only">Open sidebar</span>
          </Button>

          <Link href="/">
            <span
              className="text-lg font-bold"
              style={{
                background: "linear-gradient(135deg, #78350f, #b45309)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              K&amp;N
            </span>
          </Link>

          <div className="w-9" /> {/* Spacer to center logo */}
        </div>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
