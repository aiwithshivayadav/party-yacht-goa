export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const now = new Date();
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [
      totalBookings,
      bookingsByStatus,
      thisMonthBookings,
      lastMonthBookings,
      activeLeads,
      totalLeads,
      newTodayLeads,
      completedBookings,
      thisMonthRevenue,
      lastMonthRevenue,
      fleetTotal,
      monthlyRevenue,
    ] = await Promise.all([
      // Total bookings
      prisma.booking.count(),

      // Bookings grouped by status
      prisma.booking.groupBy({
        by: ["status"],
        _count: { status: true },
      }),

      // This month bookings
      prisma.booking.count({
        where: { createdAt: { gte: startOfThisMonth } },
      }),

      // Last month bookings
      prisma.booking.count({
        where: { createdAt: { gte: startOfLastMonth, lte: endOfLastMonth } },
      }),

      // Active leads (not cancelled or lost)
      prisma.lead.count({
        where: { status: { notIn: ["CANCELLED", "LOST"] } },
      }),

      // Total leads
      prisma.lead.count(),

      // New leads today
      prisma.lead.count({
        where: { createdAt: { gte: startOfToday } },
      }),

      // Completed bookings with revenue
      prisma.booking.findMany({
        where: { status: "COMPLETED" },
        select: { totalAmount: true },
      }),

      // This month completed revenue
      prisma.booking.aggregate({
        where: { status: "COMPLETED", updatedAt: { gte: startOfThisMonth } },
        _sum: { totalAmount: true },
      }),

      // Last month completed revenue
      prisma.booking.aggregate({
        where: { status: "COMPLETED", updatedAt: { gte: startOfLastMonth, lte: endOfLastMonth } },
        _sum: { totalAmount: true },
      }),

      // Fleet count
      prisma.yacht.count({ where: { isActive: true } }),

      // Revenue per month for last 12 months (raw bookings)
      prisma.booking.findMany({
        where: {
          status: "COMPLETED",
          date: { gte: new Date(now.getFullYear(), now.getMonth() - 11, 1) },
        },
        select: { date: true, totalAmount: true },
      }),
    ]);

    // Compute totals
    const totalRevenue = completedBookings.reduce((sum, b) => sum + b.totalAmount, 0);
    const thisMonthRevenueVal = thisMonthRevenue._sum.totalAmount ?? 0;
    const lastMonthRevenueVal = lastMonthRevenue._sum.totalAmount ?? 0;
    const revenueGrowth =
      lastMonthRevenueVal > 0
        ? ((thisMonthRevenueVal - lastMonthRevenueVal) / lastMonthRevenueVal) * 100
        : 0;

    // Map booking status counts
    const statusMap: Record<string, number> = {};
    for (const row of bookingsByStatus) {
      statusMap[row.status] = row._count.status;
    }

    // Build monthly revenue chart (last 12 months)
    const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const revenueByMonth: Record<string, number> = {};
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      revenueByMonth[key] = 0;
    }
    for (const b of monthlyRevenue) {
      const d = new Date(b.date);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      if (key in revenueByMonth) revenueByMonth[key] += b.totalAmount;
    }
    const recentRevenue = Object.entries(revenueByMonth).map(([key, revenue]) => {
      const [year, month] = key.split("-").map(Number);
      return { month: MONTH_NAMES[month], revenue };
    });

    // Lead conversion rate (confirmed / total)
    const confirmedLeads = await prisma.lead.count({ where: { status: "CONFIRMED" } });
    const conversionRate = totalLeads > 0 ? (confirmedLeads / totalLeads) * 100 : 0;

    const stats = {
      revenue: {
        total: totalRevenue,
        thisMonth: thisMonthRevenueVal,
        lastMonth: lastMonthRevenueVal,
        growth: parseFloat(revenueGrowth.toFixed(2)),
      },
      bookings: {
        total: totalBookings,
        thisMonth: thisMonthBookings,
        lastMonth: lastMonthBookings,
        pending: statusMap["PENDING"] ?? 0,
        confirmed: statusMap["CONFIRMED"] ?? 0,
        completed: statusMap["COMPLETED"] ?? 0,
        cancelled: statusMap["CANCELLED"] ?? 0,
        noShow: statusMap["NO_SHOW"] ?? 0,
      },
      leads: {
        total: totalLeads,
        active: activeLeads,
        newToday: newTodayLeads,
        conversionRate: parseFloat(conversionRate.toFixed(1)),
      },
      fleet: {
        total: fleetTotal,
        active: fleetTotal,
        utilization: 0, // Requires time-slot data — left as 0 until implemented
      },
      recentRevenue,
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error("Failed to fetch dashboard stats:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
