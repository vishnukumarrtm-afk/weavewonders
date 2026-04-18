"use client";

import DashboardLayout from "@/components/layout/DashboardLayout";

export default function WorkerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout role="WORKER">{children}</DashboardLayout>;
}
