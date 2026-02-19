import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { eventSchema } from "@/lib/validations";

const EVENT_COLORS: Record<string, string> = {
  court_deadline: "red",
  hearing: "orange",
  payment: "yellow",
  uscis: "green",
  internal: "blue",
};

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const leadId = searchParams.get("leadId");
  const eventType = searchParams.get("eventType");
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const where: Record<string, unknown> = {};
  if (leadId) where.leadId = leadId;
  if (eventType) where.eventType = eventType;
  if (from || to) {
    where.startDate = {};
    if (from) (where.startDate as Record<string, unknown>).gte = new Date(from);
    if (to) (where.startDate as Record<string, unknown>).lte = new Date(to);
  }

  const events = await prisma.event.findMany({
    where,
    include: {
      lead: { select: { id: true, firstName: true, lastName: true, caseNumber: true } },
    },
    orderBy: { startDate: "asc" },
  });

  return NextResponse.json(events);
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const validated = eventSchema.parse(body);

    const event = await prisma.event.create({
      data: {
        title: validated.title,
        description: validated.description || null,
        startDate: new Date(validated.startDate),
        endDate: validated.endDate ? new Date(validated.endDate) : null,
        allDay: validated.allDay,
        eventType: validated.eventType,
        color: EVENT_COLORS[validated.eventType] || "blue",
        leadId: validated.leadId || null,
        createdById: (session.user as { id: string }).id,
        alert10Days: validated.alert10Days,
        alert5Days: validated.alert5Days,
        alert1Day: validated.alert1Day,
        alertSameDay: validated.alertSameDay,
      },
    });

    return NextResponse.json(event, { status: 201 });
  } catch (error: unknown) {
    if (error && typeof error === "object" && "issues" in error) {
      return NextResponse.json({ error: "Invalid input", details: (error as { issues: unknown }).issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
