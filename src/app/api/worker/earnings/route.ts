import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const workerId = searchParams.get("workerId");

    if (!workerId) {
      return NextResponse.json(
        { success: false, error: "workerId is required" },
        { status: 400 }
      );
    }

    const worker = await prisma.worker.findUnique({
      where: { id: workerId },
      include: { store: true },
    });

    if (!worker || !worker.store) {
      return NextResponse.json(
        { success: false, error: "Worker or store not found" },
        { status: 404 }
      );
    }

    const storeId = worker.store.id;

    // Total earnings from delivered/non-cancelled orders
    const totalEarningsData = await prisma.order.aggregate({
      where: { storeId, status: { not: "CANCELLED" } },
      _sum: { total: true },
    });

    const totalEarnings = totalEarningsData._sum.total || 0;

    // Total withdrawn
    const totalWithdrawnData = await prisma.withdrawal.aggregate({
      where: { workerId, status: { in: ["APPROVED", "PAID"] } },
      _sum: { amount: true },
    });

    const totalWithdrawn = totalWithdrawnData._sum.amount || 0;

    // Pending withdrawals
    const pendingWithdrawalsData = await prisma.withdrawal.aggregate({
      where: { workerId, status: "PENDING" },
      _sum: { amount: true },
    });

    const pendingWithdrawals = pendingWithdrawalsData._sum.amount || 0;

    const availableBalance = totalEarnings - totalWithdrawn - pendingWithdrawals;

    // Monthly breakdown for last 12 months
    const now = new Date();
    const twelveMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);

    const orders = await prisma.order.findMany({
      where: {
        storeId,
        status: { not: "CANCELLED" },
        createdAt: { gte: twelveMonthsAgo },
      },
      select: {
        total: true,
        createdAt: true,
      },
    });

    const monthlyBreakdown: Record<string, number> = {};
    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      monthlyBreakdown[key] = 0;
    }

    for (const order of orders) {
      const key = `${order.createdAt.getFullYear()}-${String(order.createdAt.getMonth() + 1).padStart(2, "0")}`;
      if (monthlyBreakdown[key] !== undefined) {
        monthlyBreakdown[key] += order.total;
      }
    }

    const monthlyData = Object.entries(monthlyBreakdown)
      .map(([month, earnings]) => ({ month, earnings }))
      .reverse();

    // Order-wise earnings (recent 50)
    const orderEarnings = await prisma.order.findMany({
      where: { storeId, status: { not: "CANCELLED" } },
      select: {
        id: true,
        orderNumber: true,
        total: true,
        status: true,
        createdAt: true,
        user: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({
      success: true,
      data: {
        totalEarnings,
        totalWithdrawn,
        pendingWithdrawals,
        availableBalance,
        monthlyData,
        orderEarnings,
      },
    });
  } catch (error) {
    console.error("Error fetching earnings:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch earnings" },
      { status: 500 }
    );
  }
}
