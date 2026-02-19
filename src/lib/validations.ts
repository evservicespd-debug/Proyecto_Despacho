import { z } from "zod";

export const leadSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  street: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip: z.string().optional(),
  caseType: z.enum(["immigration", "family", "criminal", "other"]),
  caseSubtype: z
    .enum(["asylum", "deportation", "family_visa", "naturalization", "other"])
    .optional()
    .nullable(),
  description: z.string().optional(),
  legalEvaluation: z.string().optional(),
  consultationDate: z.string().optional(),
  status: z.enum(["lead", "consultation_scheduled", "retained", "rejected"]),
  assignedToId: z.string().optional().nullable(),
});

export type LeadFormData = z.infer<typeof leadSchema>;

export const contractSchema = z.object({
  leadId: z.string().min(1),
  servicesEn: z.string().min(1, "Services description (English) is required"),
  servicesEs: z.string().min(1, "Services description (Spanish) is required"),
  totalFee: z.number().positive("Fee must be positive"),
  paymentPlan: z.string().optional(),
  status: z.enum(["draft", "sent", "signed", "cancelled"]),
});

export type ContractFormData = z.infer<typeof contractSchema>;

export const eventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().optional(),
  allDay: z.boolean().default(false),
  eventType: z.enum([
    "court_deadline",
    "hearing",
    "payment",
    "uscis",
    "internal",
  ]),
  leadId: z.string().optional().nullable(),
  alert10Days: z.boolean().default(true),
  alert5Days: z.boolean().default(true),
  alert1Day: z.boolean().default(true),
  alertSameDay: z.boolean().default(true),
});

export type EventFormData = z.infer<typeof eventSchema>;

export const todoSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  status: z.enum(["pending", "in_progress", "completed", "cancelled"]),
  leadId: z.string().optional().nullable(),
});

export type TodoFormData = z.infer<typeof todoSchema>;

export const paymentSchema = z.object({
  leadId: z.string().min(1),
  amount: z.number().positive(),
  dueDate: z.string().min(1),
  status: z.enum(["pending", "paid", "overdue", "cancelled"]),
  method: z.string().optional(),
  notes: z.string().optional(),
});

export type PaymentFormData = z.infer<typeof paymentSchema>;

export const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type RegisterFormData = z.infer<typeof registerSchema>;
