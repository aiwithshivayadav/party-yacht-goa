export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET /api/bookings/:id
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        yacht: { select: { id: true, name: true, slug: true, priceFrom: true } },
        customer: { select: { id: true, name: true, email: true, image: true } },
        payments: { orderBy: { createdAt: "desc" } },
        invoices: { orderBy: { createdAt: "desc" } },
        activities: { orderBy: { createdAt: "desc" }, take: 20 },
      },
    });

    if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });

    return NextResponse.json({ booking });
  } catch (error) {
    console.error("Failed to fetch booking:", error);
    return NextResponse.json({ error: "Failed to fetch booking" }, { status: 500 });
  }
}

// PATCH /api/bookings/:id
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    const body = await req.json();
    const { status, paymentStatus, internalNotes, cancelReason, date, time, paidAmount } = body;

    const data: Record<string, unknown> = {};

    if (status !== undefined) {
      data.status = status;
      if (status === "CONFIRMED") data.confirmedAt = new Date();
      if (status === "CANCELLED") {
        data.cancelledAt = new Date();
        if (cancelReason) data.cancelReason = cancelReason;
      }
    }
    if (paymentStatus !== undefined) data.paymentStatus = paymentStatus;
    if (internalNotes !== undefined) data.internalNotes = internalNotes;
    if (date !== undefined) data.date = new Date(date);
    if (time !== undefined) data.time = time;
    if (paidAmount !== undefined) data.paidAmount = parseFloat(paidAmount);

    const booking = await prisma.booking.update({
      where: { id },
      data,
      include: {
        yacht: { select: { id: true, name: true, slug: true } },
        payments: true,
      },
    });

    return NextResponse.json({ success: true, booking });
  } catch (error) {
    console.error("Failed to update booking:", error);
    return NextResponse.json({ error: "Failed to update booking" }, { status: 500 });
  }
}

// DELETE /api/bookings/:id
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;

    await prisma.booking.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete booking:", error);
    return NextResponse.json({ error: "Failed to delete booking" }, { status: 500 });
  }
}
