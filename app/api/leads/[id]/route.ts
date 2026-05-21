export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET /api/leads/:id
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;

    const lead = await prisma.lead.findUnique({
      where: { id },
      include: {
        yacht: { select: { id: true, name: true, slug: true, priceFrom: true } },
        assignedTo: { select: { id: true, name: true, email: true, image: true, role: true } },
        notes: {
          include: {
            author: { select: { id: true, name: true, email: true, image: true } },
          },
          orderBy: { createdAt: "desc" },
        },
        activities: { orderBy: { createdAt: "desc" }, take: 20 },
      },
    });

    if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });

    return NextResponse.json({ lead });
  } catch (error) {
    console.error("Failed to fetch lead:", error);
    return NextResponse.json({ error: "Failed to fetch lead" }, { status: 500 });
  }
}

// PATCH /api/leads/:id
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    const body = await req.json();
    const { status, priority, assignedToId, followUpAt, tags, note, isPrivateNote } = body;

    // Build update payload with only provided fields
    const data: Record<string, unknown> = {};
    if (status !== undefined) data.status = status;
    if (priority !== undefined) data.priority = priority;
    if (assignedToId !== undefined) data.assignedToId = assignedToId || null;
    if (followUpAt !== undefined) data.followUpAt = followUpAt ? new Date(followUpAt) : null;
    if (tags !== undefined) data.tags = tags;

    // Mark convertedAt when status changes to CONFIRMED
    if (status === "CONFIRMED" && !data.convertedAt) {
      data.convertedAt = new Date();
    }

    const updated = await prisma.lead.update({
      where: { id },
      data,
      include: {
        assignedTo: { select: { id: true, name: true, email: true, image: true } },
      },
    });

    // Add note if provided
    if (note && typeof note === "string" && note.trim()) {
      const userId = (session.user as { id?: string }).id;
      if (userId) {
        await prisma.leadNote.create({
          data: {
            content: note.trim(),
            isPrivate: isPrivateNote === true,
            leadId: id,
            authorId: userId,
          },
        });
      }
    }

    return NextResponse.json({ success: true, lead: updated });
  } catch (error) {
    console.error("Failed to update lead:", error);
    return NextResponse.json({ error: "Failed to update lead" }, { status: 500 });
  }
}

// DELETE /api/leads/:id
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;

    await prisma.lead.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete lead:", error);
    return NextResponse.json({ error: "Failed to delete lead" }, { status: 500 });
  }
}
