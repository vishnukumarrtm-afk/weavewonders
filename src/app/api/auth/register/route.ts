import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { firebaseUid, email, name, role } = body;

    if (!firebaseUid || !email || !name) {
      return NextResponse.json(
        { success: false, error: "firebaseUid, email, and name are required" },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ firebaseUid }, { email }],
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: "User already exists" },
        { status: 409 }
      );
    }

    const userRole: UserRole = role === "WORKER" ? UserRole.WORKER : role === "ADMIN" ? UserRole.ADMIN : UserRole.USER;

    const user = await prisma.user.create({
      data: {
        firebaseUid,
        email,
        name,
        role: userRole,
      },
    });

    if (userRole === UserRole.WORKER) {
      await prisma.worker.create({
        data: {
          userId: user.id,
        },
      });
    }

    const fullUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        worker: {
          include: {
            store: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, data: fullUser }, { status: 201 });
  } catch (error) {
    console.error("Error registering user:", error);
    return NextResponse.json(
      { success: false, error: "Failed to register user" },
      { status: 500 }
    );
  }
}
