import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    + "-" + Date.now().toString(36);
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");

    const where: Record<string, unknown> = {
      status: "APPROVED",
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const stores = await prisma.store.findMany({
      where,
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: stores });
  } catch (error) {
    console.error("Error fetching stores:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch stores" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { workerId, name, description, banner, logo, phone, email, address } = body;

    if (!workerId || !name) {
      return NextResponse.json(
        { success: false, error: "workerId and name are required" },
        { status: 400 }
      );
    }

    const existingStore = await prisma.store.findUnique({
      where: { workerId },
    });

    if (existingStore) {
      return NextResponse.json(
        { success: false, error: "Worker already has a store" },
        { status: 409 }
      );
    }

    const slug = generateSlug(name);

    const store = await prisma.store.create({
      data: {
        workerId,
        name,
        slug,
        description: description || null,
        banner: banner || null,
        logo: logo || null,
        phone: phone || null,
        email: email || null,
        address: address || null,
      },
    });

    return NextResponse.json({ success: true, data: store }, { status: 201 });
  } catch (error) {
    console.error("Error creating store:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create store" },
      { status: 500 }
    );
  }
}
