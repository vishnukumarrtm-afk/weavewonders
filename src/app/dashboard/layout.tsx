"use client";

import DashboardLayout from "@/components/layout/DashboardLayout";

export default function UserDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout role="USER">{children}</DashboardLayout>;
}
