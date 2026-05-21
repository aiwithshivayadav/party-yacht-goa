export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { generateBookingCode, calculateAddonsPrice } from "@/lib/utils";
import { sendBookingConfirmation } from "@/lib/email";

// GET /api/bookings
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (status) where.status = status;
    if (from || to) {
      where.date = {
        ...(from ? { gte: new Date(from) } : {}),
        ...(to ? { lte: new Date(to) } : {}),
      };
    }
    if (search) {
      where.OR = [
        { customerName: { contains: search, mode: "insensitive" } },
        { customerEmail: { contains: search, mode: "insensitive" } },
        { customerPhone: { contains: search, mode: "insensitive" } },
        { bookingCode: { contains: search, mode: "insensitive" } },
      ];
    }

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: {
          yacht: { select: { id: true, name: true, slug: true } },
          payments: true,
        },
        orderBy: { date: "asc" },
        skip,
        take: limit,
      }),
      prisma.booking.count({ where }),
    ]);

    return NextResponse.json({ bookings, total, page, limit });
  } catch (error) {
    console.error("Failed to fetch bookings:", error);
    return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 });
  }
}

// POST /api/bookings — create booking (from admin or booking form)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customerName, customerEmail, customerPhone, customerWhatsapp, country,
      yachtId, yachtName, date, time, duration, durationHrs,
      adults, children, occasion, addons, pickupPoint, specialRequests,
      basePrice, discount,
    } = body;

    if (!customerName || !customerEmail || !customerPhone || !yachtId || !date) {
      return NextResponse.json({ error: "Missing required booking fields" }, { status: 400 });
    }

    const addonsPrice = calculateAddonsPrice(addons || []);
    const taxAmount = 0;
    const totalAmount = (basePrice || 0) + addonsPrice - (discount || 0) + taxAmount;
    const bookingCode = generateBookingCode();

    const booking = await prisma.booking.create({
      data: {
        bookingCode,
        customerName,
        customerEmail,
        customerPhone,
        customerWhatsapp: customerWhatsapp || null,
        country: country || null,
        yachtId,
        date: new Date(date),
        time: time || "10:00",
        duration: duration || "2 Hours",
        durationHrs: parseFloat(durationHrs || "2"),
        adults: parseInt(adults),
        children: parseInt(children || "0"),
        occasion: occasion || null,
        addons: addons || [],
        pickupPoint: pickupPoint || null,
        specialRequests: specialRequests || null,
        basePrice: parseFloat(basePrice || "0"),
        addonsPrice,
        discount: parseFloat(discount || "0"),
        taxAmount,
        totalAmount,
        status: "PENDING",
        paymentStatus: "PENDING",
      },
    });

    // Send confirmation email (non-blocking)
    sendBookingConfirmation({
      bookingCode: booking.bookingCode,
      customerName: booking.customerName,
      customerEmail: booking.customerEmail,
      yachtName: yachtName || "Your Selected Yacht",
      date: booking.date,
      time: booking.time,
      duration: booking.duration,
      adults: booking.adults,
      children: booking.children,
      occasion: booking.occasion || undefined,
      totalAmount: booking.totalAmount,
      addons: booking.addons,
    }).catch((err) => console.error("Booking confirmation email failed:", err));

    return NextResponse.json({
      success: true,
      bookingCode: booking.bookingCode,
      bookingId: booking.id,
      totalAmount: booking.totalAmount,
      message: "Booking created successfully!",
    });
  } catch (error) {
    console.error("Booking creation error:", error);
    return NextResponse.json({ error: "Failed to create booking" }, { status: 500 });
  }
}
