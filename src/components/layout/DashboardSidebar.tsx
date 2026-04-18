"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Heart,
  MapPin,
  UserCircle,
  Star,
  Store,
  Box,
  ClipboardList,
  DollarSign,
  MessageSquare,
  Users,
  Image as ImageIcon,
  BarChart3,
  HelpCircle,
  Banknote,
  Tags,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";

import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "@/components/ui/avatar";

interface SidebarLink {
  label: string;
  href: string;
  icon: React.ElementType;
}

const userLinks: SidebarLink[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Cart", href: "/dashboard/cart", icon: ShoppingCart },
  { label: "My Orders", href: "/dashboard/my-orders", icon: Package },
  { label: "Wishlist", href: "/dashboard/wishlist", icon: Heart },
  { label: "Addresses", href: "/dashboard/addresses", icon: MapPin },
  { label: "Profile", href: "/dashboard/profile", icon: UserCircle },
  { label: "Reviews", href: "/dashboard/reviews", icon: Star },
];

const workerLinks: SidebarLink[] = [
  { label: "Dashboard", href: "/worker", icon: LayoutDashboard },
  { label: "Store", href: "/worker/store", icon: Store },
  { label: "Products", href: "/worker/products", icon: Box },
  { label: "Orders", href: "/worker/orders", icon: ClipboardList },
  { label: "Earnings", href: "/worker/earnings", icon: DollarSign },
  { label: "Reviews", href: "/worker/reviews", icon: Star },
  { label: "Messages", href: "/worker/messages", icon: MessageSquare },
  { label: "Profile", href: "/worker/profile", icon: UserCircle },
];

const adminLinks: SidebarLink[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Workers", href: "/admin/workers", icon: Users },
  { label: "Stores", href: "/admin/stores", icon: Store },
  { label: "Products", href: "/admin/products", icon: Box },
  { label: "Orders", href: "/admin/orders", icon: ClipboardList },
  { label: "Withdrawals", href: "/admin/withdrawals", icon: Banknote },
  { label: "Categories", href: "/admin/categories", icon: Tags },
  { label: "Banners", href: "/admin/banners", icon: ImageIcon },
  { label: "Reports", href: "/admin/reports", icon: BarChart3 },
  { label: "Support", href: "/admin/support", icon: HelpCircle },
];

function getLinksForRole(role: "USER" | "WORKER" | "ADMIN"): SidebarLink[] {
  switch (role) {
    case "ADMIN":
      return adminLinks;
    case "WORKER":
      return workerLinks;
    default:
      return userLinks;
  }
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

interface DashboardSidebarProps {
  role: "USER" | "WORKER" | "ADMIN";
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export default function DashboardSidebar({
  role,
  collapsed = false,
  onToggleCollapse,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const links = getLinksForRole(role);

  const isActive = (href: string) => {
    if (href === `/${role.toLowerCase()}`) {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <aside
      className={`flex h-full flex-col border-r border-amber-200 bg-white transition-all duration-300 ${
        collapsed ? "w-16" : "w-64"
      }`}
    >
      {/* User Info */}
      <div className="border-b border-amber-200 p-4">
        {!collapsed && user ? (
          <div className="flex items-center gap-3">
            <Avatar>
              {user.avatar && (
                <AvatarImage src={user.avatar} alt={user.name} />
              )}
              <AvatarFallback className="bg-amber-100 text-amber-800 text-sm font-medium">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-amber-900">
                {user.name}
              </p>
              <p className="truncate text-xs text-amber-500 capitalize">
                {role.toLowerCase()}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <Avatar>
              {user?.avatar && (
                <AvatarImage src={user.avatar} alt={user?.name || ""} />
              )}
              <AvatarFallback className="bg-amber-100 text-amber-800 text-sm font-medium">
                {user ? getInitials(user.name) : "?"}
              </AvatarFallback>
            </Avatar>
          </div>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto p-2">
        <ul className="space-y-0.5">
          {links.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href);

            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                    active
                      ? "bg-amber-100 text-amber-900"
                      : "text-amber-700 hover:bg-amber-50 hover:text-amber-900"
                  } ${collapsed ? "justify-center px-0" : ""}`}
                  title={collapsed ? link.label : undefined}
                >
                  {active && (
                    <motion.div
                      layoutId="sidebar-active"
                      className="absolute inset-0 rounded-lg bg-amber-100"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <Icon
                    className={`relative z-10 size-4 shrink-0 ${
                      active ? "text-amber-800" : "text-amber-500 group-hover:text-amber-700"
                    }`}
                  />
                  {!collapsed && (
                    <span className="relative z-10 truncate">{link.label}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom Section */}
      <div className="border-t border-amber-200 p-2">
        {/* Collapse Toggle */}
        {onToggleCollapse && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleCollapse}
            className="mb-1 w-full justify-center text-amber-600 hover:bg-amber-50 hover:text-amber-800"
          >
            {collapsed ? (
              <ChevronRight className="size-4" />
            ) : (
              <>
                <ChevronLeft className="mr-2 size-4" />
                <span>Collapse</span>
              </>
            )}
          </Button>
        )}

        {/* Sign Out */}
        <Button
          variant="ghost"
          size="sm"
          onClick={signOut}
          className={`w-full text-red-600 hover:bg-red-50 hover:text-red-700 ${
            collapsed ? "justify-center px-0" : "justify-start"
          }`}
          title={collapsed ? "Sign Out" : undefined}
        >
          <LogOut className="size-4 shrink-0" />
          {!collapsed && <span className="ml-2">Sign Out</span>}
        </Button>
      </div>
    </aside>
  );
}
