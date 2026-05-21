export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET /api/fleet/[slug]
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await params;

  try {
    const yacht = await prisma.yacht.findUnique({
      where: { slug },
      include: {
        images: { orderBy: { order: "asc" } },
        features: { orderBy: { order: "asc" } },
        pricing: { orderBy: { price: "asc" } },
        specs: { orderBy: { order: "asc" } },
      },
    });

    if (!yacht) {
      return NextResponse.json({ error: "Yacht not found" }, { status: 404 });
    }

    return NextResponse.json({ yacht });
  } catch (error) {
    console.error("Failed to fetch yacht:", error);
    return NextResponse.json({ error: "Failed to fetch yacht" }, { status: 500 });
  }
}

// PATCH /api/fleet/[slug]
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await params;

  try {
    const body = await req.json();
    const { name, tagline, capacity, length, badge, description, pricing, features } = body;

    // Verify yacht exists
    const existing = await prisma.yacht.findUnique({ where: { slug } });
    if (!existing) {
      return NextResponse.json({ error: "Yacht not found" }, { status: 404 });
    }

    // Build scalar update payload — only include defined fields
    const data: Record<string, unknown> = {};
    if (name !== undefined) data.name = String(name);
    if (tagline !== undefined) data.tagline = String(tagline);
    if (capacity !== undefined) data.capacity = parseInt(String(capacity), 10);
    if (length !== undefined) data.length = String(length);
    if (badge !== undefined) data.badge = badge ? String(badge) : null;
    if (description !== undefined) data.description = String(description);

    // Update main yacht record
    await prisma.yacht.update({ where: { slug }, data });

    // Upsert pricing: find existing row by (yachtId, duration), update or create
    if (Array.isArray(pricing)) {
      for (const p of pricing as { key: string; label: string; price: string | number }[]) {
        const existingPricing = await prisma.yachtPricing.findFirst({
          where: { yachtId: existing.id, duration: p.key },
        });
        if (existingPricing) {
          await prisma.yachtPricing.update({
            where: { id: existingPricing.id },
            data: {
              price: parseFloat(String(p.price)),
              label: p.label,
            },
          });
        } else {
          await prisma.yachtPricing.create({
            data: {
              yachtId: existing.id,
              duration: p.key,
              label: p.label,
              price: parseFloat(String(p.price)),
            },
          });
        }
      }
    }

    // Replace features: delete all, recreate from submitted list
    if (Array.isArray(features)) {
      await prisma.yachtFeature.deleteMany({ where: { yachtId: existing.id } });
      const validFeatures = (features as string[]).filter((f) => f.trim());
      if (validFeatures.length > 0) {
        await prisma.yachtFeature.createMany({
          data: validFeatures.map((f, i) => ({
            yachtId: existing.id,
            name: f.trim(),
            order: i,
          })),
        });
      }
    }

    // Return updated yacht with relations
    const updated = await prisma.yacht.findUnique({
      where: { slug },
      include: {
        images: { orderBy: { order: "asc" } },
        features: { orderBy: { order: "asc" } },
        pricing: { orderBy: { price: "asc" } },
      },
    });

    return NextResponse.json({ yacht: updated });
  } catch (error) {
    console.error("Failed to update yacht:", error);
    return NextResponse.json({ error: "Failed to update yacht" }, { status: 500 });
  }
}
