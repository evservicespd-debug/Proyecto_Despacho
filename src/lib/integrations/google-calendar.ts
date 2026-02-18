/**
 * Google Calendar Integration Module
 *
 * Configure GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env
 * to enable Google Calendar functionality.
 *
 * This module provides:
 * - Event creation with color coding
 * - Automatic alert scheduling (10d, 5d, 1d, same day)
 * - Event sync with the application calendar
 */

export interface GoogleCalendarEvent {
  summary: string;
  description?: string;
  start: { dateTime: string; timeZone?: string };
  end: { dateTime: string; timeZone?: string };
  colorId?: string;
  reminders?: {
    useDefault: boolean;
    overrides?: Array<{ method: string; minutes: number }>;
  };
}

// Google Calendar color IDs mapped to our event types
const EVENT_COLOR_MAP: Record<string, string> = {
  red: "11",       // court_deadline - Tomato
  orange: "6",     // hearing - Tangerine
  yellow: "5",     // payment - Banana
  green: "10",     // uscis - Sage
  blue: "9",       // internal - Blueberry
};

/**
 * Build alert reminders based on event configuration.
 */
export function buildReminders(config: {
  alert10Days: boolean;
  alert5Days: boolean;
  alert1Day: boolean;
  alertSameDay: boolean;
}): Array<{ method: string; minutes: number }> {
  const reminders: Array<{ method: string; minutes: number }> = [];

  if (config.alert10Days) {
    reminders.push({ method: "email", minutes: 14400 }); // 10 days
    reminders.push({ method: "popup", minutes: 14400 });
  }
  if (config.alert5Days) {
    reminders.push({ method: "email", minutes: 7200 }); // 5 days
    reminders.push({ method: "popup", minutes: 7200 });
  }
  if (config.alert1Day) {
    reminders.push({ method: "email", minutes: 1440 }); // 1 day
    reminders.push({ method: "popup", minutes: 1440 });
  }
  if (config.alertSameDay) {
    reminders.push({ method: "email", minutes: 480 }); // 8 hours (morning)
    reminders.push({ method: "popup", minutes: 480 });
  }

  return reminders;
}

/**
 * Create an event in Google Calendar.
 * Requires OAuth2 access token from authenticated user.
 */
export async function createGoogleCalendarEvent(
  accessToken: string,
  event: {
    title: string;
    description?: string;
    startDate: string;
    endDate?: string;
    color: string;
    alerts: {
      alert10Days: boolean;
      alert5Days: boolean;
      alert1Day: boolean;
      alertSameDay: boolean;
    };
  }
): Promise<{ success: boolean; eventId?: string; error?: string }> {
  if (!accessToken) {
    return {
      success: false,
      error: "Google Calendar not configured. Authentication required.",
    };
  }

  try {
    const calendarEvent: GoogleCalendarEvent = {
      summary: event.title,
      description: event.description,
      start: { dateTime: new Date(event.startDate).toISOString() },
      end: {
        dateTime: event.endDate
          ? new Date(event.endDate).toISOString()
          : new Date(
              new Date(event.startDate).getTime() + 60 * 60 * 1000
            ).toISOString(),
      },
      colorId: EVENT_COLOR_MAP[event.color] || "9",
      reminders: {
        useDefault: false,
        overrides: buildReminders(event.alerts),
      },
    };

    const response = await fetch(
      "https://www.googleapis.com/calendar/v3/calendars/primary/events",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(calendarEvent),
      }
    );

    if (!response.ok) {
      throw new Error(`Calendar API error: ${response.statusText}`);
    }

    const data = await response.json();
    return { success: true, eventId: data.id };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Delete an event from Google Calendar.
 */
export async function deleteGoogleCalendarEvent(
  accessToken: string,
  eventId: string
): Promise<{ success: boolean; error?: string }> {
  if (!accessToken) {
    return { success: false, error: "Authentication required." };
  }

  try {
    const response = await fetch(
      `https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    if (!response.ok && response.status !== 404) {
      throw new Error(`Calendar API error: ${response.statusText}`);
    }

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
