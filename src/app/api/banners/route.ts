import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const active = searchParams.get("active");

    const where: Record<string, unknown> = {};
    if (type) where.type = type;
    if (active === "true") where.isActive = true;

    const banners = await prisma.banner.findMany({
      where,
      orderBy: { position: "asc" },
    });

    return NextResponse.json({ success: true, banners });
  } catch (error) {
    console.error("Error fetching banners:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch banners" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, subtitle, image, link, type, position } = body;

    if (!title || !image) {
      return NextResponse.json(
        { success: false, error: "title and image are required" },
        { status: 400 }
      );
    }

    const banner = await prisma.banner.create({
      data: {
        title,
        subtitle: subtitle || null,
        image,
        link: link || null,
        type: type || "hero",
        position: position || 0,
      },
    });

    return NextResponse.json({ success: true, data: banner }, { status: 201 });
  } catch (error) {
    console.error("Error creating banner:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create banner" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const queryId = searchParams.get("id");
    const body = await request.json();
    const { id: bodyId, ...updateData } = body;
    const id = queryId || bodyId;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Banner id is required" },
        { status: 400 }
      );
    }

    const existing = await prisma.banner.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Banner not found" },
        { status: 404 }
      );
    }

    const banner = await prisma.banner.update({
      where: { id },
      data: {
        ...(updateData.title !== undefined && { title: updateData.title }),
        ...(updateData.subtitle !== undefined && { subtitle: updateData.subtitle }),
        ...(updateData.image !== undefined && { image: updateData.image }),
        ...(updateData.link !== undefined && { link: updateData.link }),
        ...(updateData.type !== undefined && { type: updateData.type }),
        ...(updateData.position !== undefined && { position: updateData.position }),
        ...(updateData.isActive !== undefined && { isActive: updateData.isActive }),
      },
    });

    return NextResponse.json({ success: true, data: banner });
  } catch (error) {
    console.error("Error updating banner:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update banner" },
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
        { success: false, error: "Banner id is required" },
        { status: 400 }
      );
    }

    await prisma.banner.delete({ where: { id } });

    return NextResponse.json({ success: true, data: { message: "Banner deleted successfully" } });
  } catch (error) {
    console.error("Error deleting banner:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete banner" },
      { status: 500 }
    );
  }
}
