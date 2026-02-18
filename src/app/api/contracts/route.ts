import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { contractSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const contracts = await prisma.contract.findMany({
    include: {
      lead: {
        select: { id: true, firstName: true, lastName: true, caseNumber: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(contracts);
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const validated = contractSchema.parse(body);

    // Update lead status to retained
    await prisma.lead.update({
      where: { id: validated.leadId },
      data: { status: "retained" },
    });

    const contract = await prisma.contract.create({
      data: {
        leadId: validated.leadId,
        servicesEn: validated.servicesEn,
        servicesEs: validated.servicesEs,
        totalFee: validated.totalFee,
        paymentPlan: validated.paymentPlan || null,
        status: validated.status,
      },
    });

    return NextResponse.json(contract, { status: 201 });
  } catch (error: unknown) {
    if (error && typeof error === "object" && "issues" in error) {
      return NextResponse.json({ error: "Invalid input", details: (error as { issues: unknown }).issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
