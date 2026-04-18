import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [
      totalUsers,
      totalWorkers,
      totalStores,
      totalProducts,
      totalOrders,
      salesData,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.worker.count(),
      prisma.store.count(),
      prisma.product.count(),
      prisma.order.count(),
      prisma.order.aggregate({
        where: { status: { not: "CANCELLED" } },
        _sum: { total: true },
      }),
    ]);

    const totalSales = salesData._sum.total || 0;

    const recentOrders = await prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true } },
        store: { select: { id: true, name: true } },
      },
    });

    const ordersByStatus = await prisma.order.groupBy({
      by: ["status"],
      _count: { status: true },
    });

    const storesByStatus = await prisma.store.groupBy({
      by: ["status"],
      _count: { status: true },
    });

    // Generate monthly sales for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const recentOrdersForChart = await prisma.order.findMany({
      where: { status: { not: "CANCELLED" }, createdAt: { gte: sixMonthsAgo } },
      select: { total: true, createdAt: true },
    });

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyMap = new Map<string, { sales: number; orders: number }>();

    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      monthlyMap.set(key, { sales: 0, orders: 0 });
    }

    for (const order of recentOrdersForChart) {
      const d = order.createdAt;
      const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      if (monthlyMap.has(key)) {
        const entry = monthlyMap.get(key)!;
        entry.sales += Number(order.total) || 0;
        entry.orders += 1;
      }
    }

    const monthlySales = Array.from(monthlyMap.entries()).map(([month, data]) => ({
      month,
      sales: data.sales,
      orders: data.orders,
    }));

    // Format recentOrders for frontend
    const formattedRecentOrders = recentOrders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      customer: order.user?.name || "Unknown",
      store: order.store?.name || "Unknown",
      total: order.total,
      status: order.status,
      createdAt: order.createdAt,
    }));

    return NextResponse.json({
      success: true,
      totalUsers,
      totalWorkers,
      totalStores,
      totalProducts,
      totalOrders,
      totalSales,
      recentOrders: formattedRecentOrders,
      monthlySales,
      ordersByStatus: ordersByStatus.reduce(
        (acc, item) => ({ ...acc, [item.status]: item._count.status }),
        {} as Record<string, number>
      ),
      storesByStatus: storesByStatus.reduce(
        (acc, item) => ({ ...acc, [item.status]: item._count.status }),
        {} as Record<string, number>
      ),
    });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch admin stats" },
      { status: 500 }
    );
  }
}
