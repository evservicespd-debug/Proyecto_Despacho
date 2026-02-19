import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create default admin user
  const hashedPassword = await bcrypt.hash("password123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@despacho.com" },
    update: {},
    create: {
      name: "Admin Attorney",
      email: "admin@despacho.com",
      hashedPassword,
      role: "admin",
    },
  });

  console.log("Created admin user:", admin.email);

  // Create sample leads
  const lead1 = await prisma.lead.create({
    data: {
      firstName: "Maria",
      lastName: "Garcia",
      email: "maria.garcia@email.com",
      phone: "(555) 123-4567",
      street: "123 Main St",
      city: "Houston",
      state: "TX",
      zip: "77001",
      caseType: "immigration",
      caseSubtype: "asylum",
      description:
        "Client fled from violence in Central America. Seeking asylum based on persecution.",
      legalEvaluation:
        "Strong case for asylum. Client has credible fear. Need to gather country condition evidence.",
      status: "retained",
      caseNumber: "IMM-2026-0001",
      assignedToId: admin.id,
    },
  });

  const lead2 = await prisma.lead.create({
    data: {
      firstName: "Carlos",
      lastName: "Rodriguez",
      email: "carlos.r@email.com",
      phone: "(555) 234-5678",
      street: "456 Oak Ave",
      city: "Dallas",
      state: "TX",
      zip: "75201",
      caseType: "immigration",
      caseSubtype: "deportation",
      description: "Client in removal proceedings. Has US citizen children.",
      legalEvaluation: "Potential cancellation of removal. 10+ years in US.",
      status: "retained",
      caseNumber: "IMM-2026-0002",
      assignedToId: admin.id,
    },
  });

  await prisma.lead.create({
    data: {
      firstName: "Ana",
      lastName: "Martinez",
      email: "ana.m@email.com",
      phone: "(555) 345-6789",
      caseType: "immigration",
      caseSubtype: "family_visa",
      description: "US citizen spouse petitioning for wife.",
      status: "consultation_scheduled",
      consultationDate: new Date("2026-02-25T10:00:00"),
      caseNumber: "IMM-2026-0003",
      assignedToId: admin.id,
    },
  });

  await prisma.lead.create({
    data: {
      firstName: "Jose",
      lastName: "Lopez",
      phone: "(555) 456-7890",
      caseType: "criminal",
      description: "DUI charge. First offense.",
      status: "lead",
      caseNumber: "CRM-2026-0001",
      assignedToId: admin.id,
    },
  });

  // Create contracts
  await prisma.contract.create({
    data: {
      leadId: lead1.id,
      servicesEn:
        "Legal representation for asylum case including: preparation and filing of I-589, representation at asylum interview, preparation of supporting documentation and country condition evidence.",
      servicesEs:
        "Representación legal para caso de asilo incluyendo: preparación y presentación del I-589, representación en entrevista de asilo, preparación de documentación de soporte y evidencia de condiciones del país.",
      totalFee: 5000,
      paymentPlan:
        "$2,500 initial retainer, $1,250 at interview preparation, $1,250 at case completion",
      status: "signed",
      signedDate: new Date("2026-01-15"),
    },
  });

  await prisma.contract.create({
    data: {
      leadId: lead2.id,
      servicesEn:
        "Legal representation in removal proceedings including: cancellation of removal application, master hearing representation, individual hearing representation.",
      servicesEs:
        "Representación legal en procedimientos de remoción incluyendo: solicitud de cancelación de remoción, representación en audiencia maestra, representación en audiencia individual.",
      totalFee: 7500,
      paymentPlan: "$3,000 retainer, monthly payments of $750",
      status: "signed",
      signedDate: new Date("2026-01-20"),
    },
  });

  // Create events
  const now = new Date();
  await prisma.event.createMany({
    data: [
      {
        title: "Master Hearing - Garcia",
        description: "Immigration Court Master Hearing",
        startDate: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
        eventType: "hearing",
        color: "orange",
        leadId: lead1.id,
        createdById: admin.id,
      },
      {
        title: "I-589 Filing Deadline",
        description: "One-year filing deadline for asylum application",
        startDate: new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000),
        eventType: "court_deadline",
        color: "red",
        leadId: lead1.id,
        createdById: admin.id,
      },
      {
        title: "Biometrics Appointment - Rodriguez",
        startDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
        eventType: "uscis",
        color: "green",
        leadId: lead2.id,
        createdById: admin.id,
      },
      {
        title: "Garcia Payment Due",
        startDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
        eventType: "payment",
        color: "yellow",
        leadId: lead1.id,
        createdById: admin.id,
      },
      {
        title: "Review Rodriguez Evidence",
        description: "Internal review of supporting evidence",
        startDate: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
        eventType: "internal",
        color: "blue",
        leadId: lead2.id,
        createdById: admin.id,
      },
    ],
  });

  // Create todos
  await prisma.todo.createMany({
    data: [
      {
        title: "Prepare I-589 for Garcia",
        description: "Complete asylum application form",
        dueDate: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000),
        priority: "high",
        status: "in_progress",
        leadId: lead1.id,
        assignedToId: admin.id,
      },
      {
        title: "Gather country condition evidence",
        description: "Research State Department reports for El Salvador",
        dueDate: new Date(now.getTime() + 12 * 24 * 60 * 60 * 1000),
        priority: "high",
        status: "pending",
        leadId: lead1.id,
        assignedToId: admin.id,
      },
      {
        title: "File cancellation of removal motion",
        dueDate: new Date(now.getTime() + 20 * 24 * 60 * 60 * 1000),
        priority: "urgent",
        status: "pending",
        leadId: lead2.id,
        assignedToId: admin.id,
      },
      {
        title: "Follow up with Ana Martinez",
        description: "Confirm consultation appointment",
        dueDate: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000),
        priority: "medium",
        status: "pending",
        assignedToId: admin.id,
      },
      {
        title: "Update case file for Rodriguez",
        priority: "low",
        status: "pending",
        leadId: lead2.id,
        assignedToId: admin.id,
      },
    ],
  });

  // Create payments
  await prisma.payment.createMany({
    data: [
      {
        leadId: lead1.id,
        amount: 2500,
        dueDate: new Date("2026-01-15"),
        paidDate: new Date("2026-01-15"),
        status: "paid",
        method: "card",
      },
      {
        leadId: lead1.id,
        amount: 1250,
        dueDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
        status: "pending",
      },
      {
        leadId: lead1.id,
        amount: 1250,
        dueDate: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000),
        status: "pending",
      },
      {
        leadId: lead2.id,
        amount: 3000,
        dueDate: new Date("2026-01-20"),
        paidDate: new Date("2026-01-20"),
        status: "paid",
        method: "transfer",
      },
      {
        leadId: lead2.id,
        amount: 750,
        dueDate: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000),
        status: "pending",
      },
    ],
  });

  console.log("Seed data created successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
