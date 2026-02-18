import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [
    totalLeads,
    activeClients,
    pendingPayments,
    pendingPaymentAmount,
    upcomingDeadlines,
    recentLeads,
    todaysTasks,
    upcomingEvents,
    casesByType,
  ] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.count({ where: { status: "retained" } }),
    prisma.payment.count({ where: { status: "pending" } }),
    prisma.payment.aggregate({
      where: { status: "pending" },
      _sum: { amount: true },
    }),
    prisma.event.count({
      where: {
        startDate: { gte: now, lte: sevenDaysFromNow },
        eventType: { in: ["court_deadline", "hearing"] },
      },
    }),
    prisma.lead.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        caseType: true,
        status: true,
        caseNumber: true,
        createdAt: true,
      },
    }),
    prisma.todo.findMany({
      where: {
        status: { in: ["pending", "in_progress"] },
        OR: [
          { dueDate: { gte: startOfDay, lt: endOfDay } },
          { dueDate: null },
        ],
      },
      include: {
        lead: { select: { firstName: true, lastName: true } },
      },
      orderBy: { priority: "desc" },
      take: 10,
    }),
    prisma.event.findMany({
      where: { startDate: { gte: now, lte: sevenDaysFromNow } },
      include: {
        lead: { select: { firstName: true, lastName: true, caseNumber: true } },
      },
      orderBy: { startDate: "asc" },
      take: 10,
    }),
    prisma.lead.groupBy({
      by: ["caseType"],
      _count: true,
    }),
  ]);

  return NextResponse.json({
    stats: {
      totalLeads,
      activeClients,
      pendingPayments,
      pendingPaymentAmount: pendingPaymentAmount._sum.amount || 0,
      upcomingDeadlines,
    },
    recentLeads,
    todaysTasks,
    upcomingEvents,
    casesByType,
  });
}
