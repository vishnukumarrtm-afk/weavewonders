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
      include: {
        store: true,
      },
    });

    if (!worker || !worker.store) {
      return NextResponse.json(
        { success: false, error: "Worker or store not found" },
        { status: 404 }
      );
    }

    const storeId = worker.store.id;

    const [
      totalSalesData,
      totalOrders,
      pendingOrders,
      deliveredOrders,
      cancelledOrders,
    ] = await Promise.all([
      prisma.order.aggregate({
        where: { storeId, status: { not: "CANCELLED" } },
        _sum: { total: true },
      }),
      prisma.order.count({ where: { storeId } }),
      prisma.order.count({ where: { storeId, status: "PENDING" } }),
      prisma.order.count({ where: { storeId, status: "DELIVERED" } }),
      prisma.order.count({ where: { storeId, status: "CANCELLED" } }),
    ]);

    const totalSales = totalSalesData._sum.total || 0;

    // Monthly sales data for the last 12 months
    const now = new Date();
    const twelveMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);

    const monthlyOrders = await prisma.order.findMany({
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

    const monthlySales: Record<string, number> = {};
    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      monthlySales[key] = 0;
    }

    for (const order of monthlyOrders) {
      const key = `${order.createdAt.getFullYear()}-${String(order.createdAt.getMonth() + 1).padStart(2, "0")}`;
      if (monthlySales[key] !== undefined) {
        monthlySales[key] += order.total;
      }
    }

    const monthlySalesData = Object.entries(monthlySales)
      .map(([month, sales]) => ({ month, sales }))
      .reverse();

    return NextResponse.json({
      success: true,
      data: {
        totalSales,
        totalOrders,
        pendingOrders,
        deliveredOrders,
        cancelledOrders,
        storeRating: worker.store.rating,
        totalRatings: worker.store.totalRatings,
        monthlySalesData,
      },
    });
  } catch (error) {
    console.error("Error fetching worker stats:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch worker stats" },
      { status: 500 }
    );
  }
}
