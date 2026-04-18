import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const workers = await prisma.worker.findMany({
      include: {
        user: { select: { id: true, name: true, email: true, avatar: true, phone: true, isBlocked: true, createdAt: true } },
        store: { select: { id: true, name: true, slug: true, status: true, rating: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, workers });
  } catch (error) {
    console.error("Error fetching workers:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch workers" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { workerId, id, isSuspended } = body;
    const resolvedId = workerId || id;

    if (!resolvedId || isSuspended === undefined) {
      return NextResponse.json(
        { success: false, error: "workerId and isSuspended are required" },
        { status: 400 }
      );
    }

    const worker = await prisma.worker.update({
      where: { id: resolvedId },
      data: { isSuspended },
      include: {
        user: { select: { id: true, name: true, email: true } },
        store: { select: { id: true, name: true, status: true } },
      },
    });

    return NextResponse.json({ success: true, data: worker });
  } catch (error) {
    console.error("Error updating worker:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update worker" },
      { status: 500 }
    );
  }
}
