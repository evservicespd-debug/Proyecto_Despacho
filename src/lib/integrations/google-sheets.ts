/**
 * Google Sheets Integration Module
 *
 * Configure GOOGLE_SHEETS_PRIVATE_KEY, GOOGLE_SHEETS_CLIENT_EMAIL,
 * and GOOGLE_SHEETS_SPREADSHEET_ID in .env to enable Sheets functionality.
 *
 * Automated sheets:
 * - Master list of all clients
 * - Active cases tracker with status
 * - Payment register (receivables)
 * - Deadline log (met/pending)
 * - Firm metrics
 */

export interface SheetRow {
  range: string;
  values: (string | number)[][];
}

/**
 * Append a row to a Google Sheet.
 * Requires service account credentials configured in .env.
 */
export async function appendToSheet(
  sheetName: string,
  values: (string | number)[][]
): Promise<{ success: boolean; error?: string }> {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const clientEmail = process.env.GOOGLE_SHEETS_CLIENT_EMAIL;
  const privateKey = process.env.GOOGLE_SHEETS_PRIVATE_KEY;

  if (!spreadsheetId || !clientEmail || !privateKey) {
    return {
      success: false,
      error:
        "Google Sheets not configured. Set GOOGLE_SHEETS_SPREADSHEET_ID, GOOGLE_SHEETS_CLIENT_EMAIL, and GOOGLE_SHEETS_PRIVATE_KEY in .env",
    };
  }

  // In production, use google-auth-library for JWT auth
  // This is a stub showing the API structure
  try {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${sheetName}!A:Z:append?valueInputOption=USER_ENTERED`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Authorization would use JWT token from service account
      },
      body: JSON.stringify({ values }),
    });

    if (!response.ok) {
      throw new Error(`Sheets API error: ${response.statusText}`);
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Format a lead/client record for the master list sheet.
 */
export function formatClientRow(client: {
  caseNumber: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  caseType: string;
  caseSubtype?: string | null;
  status: string;
  createdAt: string;
}): (string | number)[] {
  return [
    client.caseNumber,
    client.lastName,
    client.firstName,
    client.email || "",
    client.phone || "",
    client.caseType,
    client.caseSubtype || "",
    client.status,
    new Date(client.createdAt).toLocaleDateString(),
  ];
}

/**
 * Format a payment record for the payments sheet.
 */
export function formatPaymentRow(payment: {
  clientName: string;
  caseNumber: string;
  amount: number;
  dueDate: string;
  paidDate?: string | null;
  status: string;
  method?: string | null;
}): (string | number)[] {
  return [
    payment.clientName,
    payment.caseNumber,
    payment.amount,
    new Date(payment.dueDate).toLocaleDateString(),
    payment.paidDate ? new Date(payment.paidDate).toLocaleDateString() : "",
    payment.status,
    payment.method || "",
  ];
}

/**
 * Format a deadline record for the deadlines sheet.
 */
export function formatDeadlineRow(event: {
  title: string;
  clientName?: string;
  caseNumber?: string;
  eventType: string;
  startDate: string;
  completed: boolean;
}): (string | number)[] {
  return [
    event.title,
    event.clientName || "",
    event.caseNumber || "",
    event.eventType,
    new Date(event.startDate).toLocaleDateString(),
    event.completed ? "Completed" : "Pending",
  ];
}

/**
 * Sheet names used for the automated spreadsheet.
 */
export const SHEET_NAMES = {
  MASTER_LIST: "Master List",
  ACTIVE_CASES: "Active Cases",
  PAYMENTS: "Payments",
  DEADLINES: "Deadlines",
  METRICS: "Metrics",
} as const;

/**
 * Headers for each sheet tab.
 */
export const SHEET_HEADERS: Record<string, string[]> = {
  [SHEET_NAMES.MASTER_LIST]: [
    "Case Number",
    "Last Name",
    "First Name",
    "Email",
    "Phone",
    "Case Type",
    "Subtype",
    "Status",
    "Created Date",
  ],
  [SHEET_NAMES.ACTIVE_CASES]: [
    "Case Number",
    "Client Name",
    "Case Type",
    "Subtype",
    "Status",
    "Next Deadline",
    "Attorney",
  ],
  [SHEET_NAMES.PAYMENTS]: [
    "Client Name",
    "Case Number",
    "Amount",
    "Due Date",
    "Paid Date",
    "Status",
    "Method",
  ],
  [SHEET_NAMES.DEADLINES]: [
    "Event",
    "Client Name",
    "Case Number",
    "Type",
    "Date",
    "Status",
  ],
  [SHEET_NAMES.METRICS]: [
    "Metric",
    "Value",
    "Period",
    "Updated",
  ],
};
