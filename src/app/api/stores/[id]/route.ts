import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Support lookup by id (UUID) or slug
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

    const store = await prisma.store.findUnique({
      where: isUuid ? { id } : { slug: id },
      include: {
        worker: {
          include: {
            user: { select: { id: true, name: true, email: true, avatar: true } },
          },
        },
        products: {
          where: { isActive: true },
          include: {
            category: { select: { id: true, name: true, slug: true } },
          },
          orderBy: { createdAt: "desc" },
        },
        _count: {
          select: { products: true, orders: true },
        },
      },
    });

    if (!store) {
      return NextResponse.json(
        { success: false, error: "Store not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: store });
  } catch (error) {
    console.error("Error fetching store:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch store" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = await prisma.store.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Store not found" },
        { status: 404 }
      );
    }

    const store = await prisma.store.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.banner !== undefined && { banner: body.banner }),
        ...(body.logo !== undefined && { logo: body.logo }),
        ...(body.phone !== undefined && { phone: body.phone }),
        ...(body.email !== undefined && { email: body.email }),
        ...(body.address !== undefined && { address: body.address }),
        ...(body.isOpen !== undefined && { isOpen: body.isOpen }),
        ...(body.status !== undefined && { status: body.status }),
      },
    });

    return NextResponse.json({ success: true, data: store });
  } catch (error) {
    console.error("Error updating store:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update store" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await prisma.store.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Store not found" },
        { status: 404 }
      );
    }

    await prisma.store.delete({ where: { id } });

    return NextResponse.json({ success: true, data: { message: "Store deleted successfully" } });
  } catch (error) {
    console.error("Error deleting store:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete store" },
      { status: 500 }
    );
  }
}
