import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      include: {
        _count: {
          select: { orders: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, users });
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, id, isBlocked } = body;
    const resolvedId = userId || id;

    if (!resolvedId || isBlocked === undefined) {
      return NextResponse.json(
        { success: false, error: "userId and isBlocked are required" },
        { status: 400 }
      );
    }

    const user = await prisma.user.update({
      where: { id: resolvedId },
      data: { isBlocked },
    });

    return NextResponse.json({ success: true, data: user });
  } catch (error) {
    console.error("Error updating user:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update user" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    let id = searchParams.get("id");

    // Also support JSON body with userId
    if (!id) {
      try {
        const body = await request.json();
        id = body.userId || body.id;
      } catch {}
    }

    if (!id) {
      return NextResponse.json(
        { success: false, error: "User id is required" },
        { status: 400 }
      );
    }

    await prisma.user.delete({ where: { id } });

    return NextResponse.json({ success: true, data: { message: "User deleted successfully" } });
  } catch (error) {
    console.error("Error deleting user:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete user" },
      { status: 500 }
    );
  }
}
