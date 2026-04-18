import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    const where: Record<string, string> = {};
    if (userId) where.userId = userId;

    const tickets = await prisma.supportTicket.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true, avatar: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, tickets });
  } catch (error) {
    console.error("Error fetching support tickets:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch support tickets" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, subject, message } = body;

    if (!userId || !subject || !message) {
      return NextResponse.json(
        { success: false, error: "userId, subject, and message are required" },
        { status: 400 }
      );
    }

    const ticket = await prisma.supportTicket.create({
      data: {
        userId,
        subject,
        message,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json({ success: true, data: ticket }, { status: 201 });
  } catch (error) {
    console.error("Error creating support ticket:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create support ticket" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { ticketId, id, reply, status } = body;
    const resolvedId = ticketId || id;

    if (!resolvedId) {
      return NextResponse.json(
        { success: false, error: "Ticket id is required" },
        { status: 400 }
      );
    }

    const existing = await prisma.supportTicket.findUnique({ where: { id: resolvedId } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Ticket not found" },
        { status: 404 }
      );
    }

    if (status) {
      const validStatuses = ["OPEN", "IN_PROGRESS", "CLOSED"];
      if (!validStatuses.includes(status)) {
        return NextResponse.json(
          { success: false, error: "Invalid status. Must be one of: " + validStatuses.join(", ") },
          { status: 400 }
        );
      }
    }

    const ticket = await prisma.supportTicket.update({
      where: { id: resolvedId },
      data: {
        ...(reply !== undefined && { reply }),
        ...(status !== undefined && { status }),
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json({ success: true, data: ticket });
  } catch (error) {
    console.error("Error updating support ticket:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update support ticket" },
      { status: 500 }
    );
  }
}
