import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "userId is required" },
        { status: 400 }
      );
    }

    const addresses = await prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ success: true, data: addresses });
  } catch (error) {
    console.error("Error fetching addresses:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch addresses" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, label, fullName, phone, street, city, state, pincode, country, isDefault } = body;

    if (!userId || !fullName || !phone || !street || !city || !state || !pincode) {
      return NextResponse.json(
        { success: false, error: "Required fields: userId, fullName, phone, street, city, state, pincode" },
        { status: 400 }
      );
    }

    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    const address = await prisma.address.create({
      data: {
        userId,
        label: label || "Home",
        fullName,
        phone,
        street,
        city,
        state,
        pincode,
        country: country || "India",
        isDefault: isDefault || false,
      },
    });

    return NextResponse.json({ success: true, data: address }, { status: 201 });
  } catch (error) {
    console.error("Error creating address:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create address" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updateData } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Address id is required" },
        { status: 400 }
      );
    }

    const existing = await prisma.address.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Address not found" },
        { status: 404 }
      );
    }

    if (updateData.isDefault) {
      await prisma.address.updateMany({
        where: { userId: existing.userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    const address = await prisma.address.update({
      where: { id },
      data: {
        ...(updateData.label !== undefined && { label: updateData.label }),
        ...(updateData.fullName !== undefined && { fullName: updateData.fullName }),
        ...(updateData.phone !== undefined && { phone: updateData.phone }),
        ...(updateData.street !== undefined && { street: updateData.street }),
        ...(updateData.city !== undefined && { city: updateData.city }),
        ...(updateData.state !== undefined && { state: updateData.state }),
        ...(updateData.pincode !== undefined && { pincode: updateData.pincode }),
        ...(updateData.country !== undefined && { country: updateData.country }),
        ...(updateData.isDefault !== undefined && { isDefault: updateData.isDefault }),
      },
    });

    return NextResponse.json({ success: true, data: address });
  } catch (error) {
    console.error("Error updating address:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update address" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Address id is required" },
        { status: 400 }
      );
    }

    await prisma.address.delete({ where: { id } });

    return NextResponse.json({ success: true, data: { message: "Address deleted successfully" } });
  } catch (error) {
    console.error("Error deleting address:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete address" },
      { status: 500 }
    );
  }
}
