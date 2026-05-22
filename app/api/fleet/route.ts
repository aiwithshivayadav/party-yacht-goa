export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

// Utility: turn a name into a URL-safe slug
function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// GET /api/fleet — list all yachts from DB
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const yachts = await prisma.yacht.findMany({
      orderBy: { order: "asc" },
      include: {
        images: { orderBy: { order: "asc" }, take: 1 },
        features: { orderBy: { order: "asc" } },
        pricing: { orderBy: { price: "asc" } },
      },
    });
    return NextResponse.json({ yachts });
  } catch (error) {
    console.error("Failed to fetch fleet:", error);
    return NextResponse.json({ error: "Failed to fetch fleet" }, { status: 500 });
  }
}

// POST /api/fleet — create a new yacht
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const {
      name,
      tagline,
      description,
      capacity,
      length,
      badge,
      occasions,
      pricing,
      features,
      images, // Array of { url, publicId }
    } = body;

    if (!name || !capacity) {
      return NextResponse.json({ error: "Name and capacity are required" }, { status: 400 });
    }

    // Generate unique slug from name
    let slug = slugify(name);
    const existing = await prisma.yacht.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    // Determine priceFrom from the cheapest pricing tier
    const priceFrom =
      Array.isArray(pricing) && pricing.length > 0
        ? Math.min(...pricing.map((p: { price: string }) => parseFloat(String(p.price)) || 0))
        : 0;

    // Get current max order
    const maxOrder = await prisma.yacht.aggregate({ _max: { order: true } });
    const order = (maxOrder._max.order ?? 0) + 1;

    // Create yacht with nested relations
    const yacht = await prisma.yacht.create({
      data: {
        slug,
        name: name.trim(),
        tagline: tagline?.trim() || null,
        description: description?.trim() || null,
        capacity: parseInt(String(capacity), 10),
        length: length?.trim() || null,
        badge: badge?.trim() || null,
        occasions: Array.isArray(occasions) ? occasions : [],
        category: Array.isArray(occasions) ? occasions : [],
        priceFrom,
        isActive: true,
        order,
        features: Array.isArray(features)
          ? {
              create: (features as string[])
                .filter((f) => f.trim())
                .map((f, i) => ({ name: f.trim(), order: i })),
            }
          : undefined,
        pricing: Array.isArray(pricing)
          ? {
              create: (pricing as { key: string; label: string; price: string }[])
                .filter((p) => p.price)
                .map((p) => ({
                  duration: p.key,
                  label: p.label,
                  price: parseFloat(String(p.price)),
                })),
            }
          : undefined,
        images: Array.isArray(images)
          ? {
              create: (images as { url: string; publicId?: string }[]).map((img, i) => ({
                url: img.url,
                publicId: img.publicId || null,
                order: i,
                isCover: i === 0,
              })),
            }
          : undefined,
      },
      include: {
        images: true,
        features: true,
        pricing: true,
      },
    });

    return NextResponse.json({ yacht, slug }, { status: 201 });
  } catch (error) {
    console.error("Failed to create yacht:", error);
    return NextResponse.json({ error: "Failed to create yacht" }, { status: 500 });
  }
}
