import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { todoSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const leadId = searchParams.get("leadId");
  const priority = searchParams.get("priority");

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (leadId) where.leadId = leadId;
  if (priority) where.priority = priority;

  const todos = await prisma.todo.findMany({
    where,
    include: {
      lead: { select: { id: true, firstName: true, lastName: true, caseNumber: true } },
      assignedTo: { select: { id: true, name: true } },
    },
    orderBy: [{ priority: "desc" }, { dueDate: "asc" }],
  });

  return NextResponse.json(todos);
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const validated = todoSchema.parse(body);

    const todo = await prisma.todo.create({
      data: {
        title: validated.title,
        description: validated.description || null,
        dueDate: validated.dueDate ? new Date(validated.dueDate) : null,
        priority: validated.priority,
        status: validated.status,
        leadId: validated.leadId || null,
        assignedToId: (session.user as { id: string }).id,
      },
    });

    return NextResponse.json(todo, { status: 201 });
  } catch (error: unknown) {
    if (error && typeof error === "object" && "issues" in error) {
      return NextResponse.json({ error: "Invalid input", details: (error as { issues: unknown }).issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
