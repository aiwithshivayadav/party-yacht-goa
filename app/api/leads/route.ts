export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { generateLeadCode } from "@/lib/utils";
import { sendLeadNotificationToAdmin } from "@/lib/email";

// GET /api/leads — admin list with filters
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const assignedToId = searchParams.get("assignedToId");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (assignedToId) where.assignedToId = assignedToId;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
        { leadCode: { contains: search, mode: "insensitive" } },
      ];
    }

    const [leads, total] = await Promise.all([
      prisma.lead.findMany({
        where,
        include: {
          yacht: { select: { id: true, name: true, slug: true } },
          assignedTo: { select: { id: true, name: true, email: true, image: true } },
          notes: { orderBy: { createdAt: "desc" }, take: 1 },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.lead.count({ where }),
    ]);

    return NextResponse.json({ leads, total, page, limit });
  } catch (error) {
    console.error("Failed to fetch leads:", error);
    return NextResponse.json({ error: "Failed to fetch leads" }, { status: 500 });
  }
}

// POST /api/leads — public inquiry form submission
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name, email, phone, whatsapp, country,
      yachtId, yachtName, date, time, duration,
      adults, children, occasion, addons, pickupPoint, message, budget,
      source,
    } = body;

    if (!name || !email || !phone) {
      return NextResponse.json({ error: "Name, email and phone are required" }, { status: 400 });
    }

    const leadCode = generateLeadCode();

    const lead = await prisma.lead.create({
      data: {
        leadCode,
        name,
        email,
        phone,
        whatsapp: whatsapp || null,
        country: country || "India",
        yachtId: yachtId || null,
        yachtName: yachtName || null,
        date: date ? new Date(date) : null,
        time: time || null,
        duration: duration || null,
        adults: adults ? parseInt(adults) : null,
        children: children ? parseInt(children) : 0,
        occasion: occasion || null,
        addons: addons || [],
        pickupPoint: pickupPoint || null,
        message: message || null,
        budget: budget || null,
        source: source || "website",
        status: "NEW",
        priority: "MEDIUM",
      },
    });

    // Send admin notification (non-blocking)
    sendLeadNotificationToAdmin({
      leadCode: lead.leadCode,
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      yachtName: lead.yachtName || undefined,
      date: lead.date,
      occasion: lead.occasion || undefined,
      message: lead.message || undefined,
    }).catch((err) => console.error("Lead notification email failed:", err));

    return NextResponse.json({ success: true, id: lead.id, leadCode: lead.leadCode }, { status: 201 });
  } catch (error) {
    console.error("Lead creation error:", error);
    return NextResponse.json({ success: false, error: "Failed to create lead" }, { status: 500 });
  }
}
