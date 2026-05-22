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
    const {
      name,
      tagline,
      capacity,
      length,
      badge,
      description,
      occasions,
      pricing,
      features,
      imagesToAdd,      // Array of { url, publicId }
      imageIdsToDelete, // Array of image IDs to remove
    } = body;

    // Verify yacht exists
    const existing = await prisma.yacht.findUnique({ where: { slug } });
    if (!existing) {
      return NextResponse.json({ error: "Yacht not found" }, { status: 404 });
    }

    // Build scalar update payload
    const data: Record<string, unknown> = {};
    if (name !== undefined) data.name = String(name);
    if (tagline !== undefined) data.tagline = tagline ? String(tagline) : null;
    if (capacity !== undefined) data.capacity = parseInt(String(capacity), 10);
    if (length !== undefined) data.length = length ? String(length) : null;
    if (badge !== undefined) data.badge = badge ? String(badge) : null;
    if (description !== undefined) data.description = description ? String(description) : null;
    if (Array.isArray(occasions)) {
      data.occasions = occasions;
      data.category = occasions;
    }

    // Update main yacht record
    await prisma.yacht.update({ where: { slug }, data });

    // Upsert pricing rows
    if (Array.isArray(pricing)) {
      for (const p of pricing as { key: string; label: string; price: string | number }[]) {
        const existingPricing = await prisma.yachtPricing.findFirst({
          where: { yachtId: existing.id, duration: p.key },
        });
        const priceVal = parseFloat(String(p.price)) || 0;
        if (existingPricing) {
          await prisma.yachtPricing.update({
            where: { id: existingPricing.id },
            data: { price: priceVal, label: p.label },
          });
        } else {
          await prisma.yachtPricing.create({
            data: {
              yachtId: existing.id,
              duration: p.key,
              label: p.label,
              price: priceVal,
            },
          });
        }
      }

      // Update priceFrom on yacht to the minimum tier price
      const prices = (pricing as { price: string | number }[])
        .map((p) => parseFloat(String(p.price)))
        .filter((n) => n > 0);
      if (prices.length > 0) {
        await prisma.yacht.update({
          where: { slug },
          data: { priceFrom: Math.min(...prices) },
        });
      }
    }

    // Replace features atomically
    if (Array.isArray(features)) {
      await prisma.yachtFeature.deleteMany({ where: { yachtId: existing.id } });
      const valid = (features as string[]).filter((f) => f.trim());
      if (valid.length > 0) {
        await prisma.yachtFeature.createMany({
          data: valid.map((f, i) => ({
            yachtId: existing.id,
            name: f.trim(),
            order: i,
          })),
        });
      }
    }

    // Delete images that were removed
    if (Array.isArray(imageIdsToDelete) && imageIdsToDelete.length > 0) {
      await prisma.yachtImage.deleteMany({
        where: {
          id: { in: imageIdsToDelete as string[] },
          yachtId: existing.id, // Safety: only delete images belonging to this yacht
        },
      });
    }

    // Add new uploaded images
    if (Array.isArray(imagesToAdd) && imagesToAdd.length > 0) {
      // Get current max order
      const maxImg = await prisma.yachtImage.aggregate({
        where: { yachtId: existing.id },
        _max: { order: true },
      });
      const startOrder = (maxImg._max.order ?? -1) + 1;

      await prisma.yachtImage.createMany({
        data: (imagesToAdd as { url: string; publicId?: string }[]).map((img, i) => ({
          yachtId: existing.id,
          url: img.url,
          publicId: img.publicId || null,
          order: startOrder + i,
          isCover: startOrder === 0 && i === 0, // First image is cover if no images existed
        })),
      });
    }

    // Return updated yacht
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

// DELETE /api/fleet/[slug] — deactivate yacht (soft delete)
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug } = await params;

  try {
    const existing = await prisma.yacht.findUnique({ where: { slug } });
    if (!existing) return NextResponse.json({ error: "Yacht not found" }, { status: 404 });

    await prisma.yacht.update({ where: { slug }, data: { isActive: false } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to deactivate yacht:", error);
    return NextResponse.json({ error: "Failed to deactivate yacht" }, { status: 500 });
  }
}
