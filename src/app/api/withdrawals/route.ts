import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const workerId = searchParams.get("workerId");

    const where: Record<string, string> = {};
    if (workerId) where.workerId = workerId;

    const withdrawals = await prisma.withdrawal.findMany({
      where,
      include: {
        worker: {
          include: {
            user: { select: { id: true, name: true, email: true } },
            store: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, withdrawals });
  } catch (error) {
    console.error("Error fetching withdrawals:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch withdrawals" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { workerId, amount } = body;

    if (!workerId || !amount) {
      return NextResponse.json(
        { success: false, error: "workerId and amount are required" },
        { status: 400 }
      );
    }

    if (parseFloat(amount) <= 0) {
      return NextResponse.json(
        { success: false, error: "Amount must be greater than 0" },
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

    // Check available balance
    const totalEarningsData = await prisma.order.aggregate({
      where: { storeId: worker.store.id, status: { not: "CANCELLED" } },
      _sum: { total: true },
    });

    const totalWithdrawnData = await prisma.withdrawal.aggregate({
      where: { workerId, status: { in: ["APPROVED", "PAID"] } },
      _sum: { amount: true },
    });

    const pendingWithdrawalsData = await prisma.withdrawal.aggregate({
      where: { workerId, status: "PENDING" },
      _sum: { amount: true },
    });

    const totalEarnings = totalEarningsData._sum.total || 0;
    const totalWithdrawn = totalWithdrawnData._sum.amount || 0;
    const pendingWithdrawals = pendingWithdrawalsData._sum.amount || 0;
    const availableBalance = totalEarnings - totalWithdrawn - pendingWithdrawals;

    if (parseFloat(amount) > availableBalance) {
      return NextResponse.json(
        { success: false, error: `Insufficient balance. Available: ${availableBalance.toFixed(2)}` },
        { status: 400 }
      );
    }

    const withdrawal = await prisma.withdrawal.create({
      data: {
        workerId,
        amount: parseFloat(amount),
      },
      include: {
        worker: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
        },
      },
    });

    return NextResponse.json({ success: true, data: withdrawal }, { status: 201 });
  } catch (error) {
    console.error("Error creating withdrawal:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create withdrawal" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { withdrawalId, id, status, notes } = body;
    const resolvedId = withdrawalId || id;

    if (!resolvedId || !status) {
      return NextResponse.json(
        { success: false, error: "id and status are required" },
        { status: 400 }
      );
    }

    const validStatuses = ["PENDING", "APPROVED", "REJECTED", "PAID"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: "Invalid status. Must be one of: " + validStatuses.join(", ") },
        { status: 400 }
      );
    }

    const withdrawal = await prisma.withdrawal.update({
      where: { id: resolvedId },
      data: {
        status,
        ...(notes !== undefined && { notes }),
      },
      include: {
        worker: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
        },
      },
    });

    return NextResponse.json({ success: true, data: withdrawal });
  } catch (error) {
    console.error("Error updating withdrawal:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update withdrawal" },
      { status: 500 }
    );
  }
}
