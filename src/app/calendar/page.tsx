"use client";

import React, { useEffect, useState, useCallback } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useLanguage } from "@/i18n/LanguageContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Modal } from "@/components/ui/Modal";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek } from "date-fns";

interface CalendarEvent {
  id: string;
  title: string;
  description: string | null;
  startDate: string;
  endDate: string | null;
  allDay: boolean;
  eventType: string;
  color: string;
  lead: { id: string; firstName: string; lastName: string; caseNumber: string } | null;
}

interface LeadOption {
  id: string;
  firstName: string;
  lastName: string;
  caseNumber: string | null;
}

function CalendarContent() {
  const { t } = useLanguage();
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [leads, setLeads] = useState<LeadOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [filterType, setFilterType] = useState("");
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
    allDay: false,
    eventType: "internal",
    leadId: "",
    alert10Days: true,
    alert5Days: true,
    alert1Day: true,
    alertSameDay: true,
  });

  const fetchEvents = useCallback(() => {
    const from = startOfMonth(currentMonth).toISOString();
    const to = endOfMonth(currentMonth).toISOString();
    const params = new URLSearchParams({ from, to });
    if (filterType) params.set("eventType", filterType);

    fetch(`/api/events?${params}`)
      .then((res) => res.json())
      .then(setEvents)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [currentMonth, filterType]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  useEffect(() => {
    fetch("/api/leads")
      .then((res) => res.json())
      .then(setLeads)
      .catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          leadId: form.leadId || null,
        }),
      });
      if (res.ok) {
        setShowModal(false);
        setForm({
          title: "",
          description: "",
          startDate: "",
          endDate: "",
          allDay: false,
          eventType: "internal",
          leadId: "",
          alert10Days: true,
          alert5Days: true,
          alert1Day: true,
          alertSameDay: true,
        });
        fetchEvents();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    await fetch(`/api/events/${id}`, { method: "DELETE" });
    fetchEvents();
  };

  const openNewEvent = (date?: Date) => {
    if (date) {
      setForm((prev) => ({
        ...prev,
        startDate: format(date, "yyyy-MM-dd'T'HH:mm"),
      }));
    }
    setShowModal(true);
  };

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const getEventsForDay = (day: Date) => {
    return events.filter((event) => isSameDay(new Date(event.startDate), day));
  };

  const eventColorClass = (color: string) => {
    const map: Record<string, string> = {
      red: "bg-red-500",
      orange: "bg-orange-500",
      yellow: "bg-yellow-500",
      green: "bg-green-500",
      blue: "bg-blue-500",
    };
    return map[color] || "bg-gray-500";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t.calendar.title}</h1>
        <Button onClick={() => openNewEvent()}>{t.calendar.newEvent}</Button>
      </div>

      {/* Calendar Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-2 hover:bg-gray-100 rounded-lg">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h2 className="text-lg font-semibold">{format(currentMonth, "MMMM yyyy")}</h2>
          <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-2 hover:bg-gray-100 rounded-lg">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <div className="flex items-center gap-3">
          <Select
            options={[
              { value: "", label: t.common.all },
              { value: "court_deadline", label: t.calendar.eventTypes.court_deadline },
              { value: "hearing", label: t.calendar.eventTypes.hearing },
              { value: "payment", label: t.calendar.eventTypes.payment },
              { value: "uscis", label: t.calendar.eventTypes.uscis },
              { value: "internal", label: t.calendar.eventTypes.internal },
            ]}
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          />
        </div>
      </div>

      {/* Color Legend */}
      <div className="flex flex-wrap gap-4 text-sm">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-red-500"></span> {t.calendar.eventTypes.court_deadline}</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-orange-500"></span> {t.calendar.eventTypes.hearing}</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-yellow-500"></span> {t.calendar.eventTypes.payment}</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-green-500"></span> {t.calendar.eventTypes.uscis}</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-blue-500"></span> {t.calendar.eventTypes.internal}</span>
      </div>

      {/* Calendar Grid */}
      <Card>
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-7 gap-px bg-gray-200">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div key={day} className="bg-gray-50 p-2 text-center text-xs font-medium text-gray-500">
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-px bg-gray-200">
              {calendarDays.map((day) => {
                const dayEvents = getEventsForDay(day);
                return (
                  <div
                    key={day.toISOString()}
                    className={`min-h-[100px] bg-white p-1 cursor-pointer hover:bg-gray-50 ${
                      !isSameMonth(day, currentMonth) ? "opacity-40" : ""
                    }`}
                    onClick={() => {
                      setSelectedDate(day);
                      openNewEvent(day);
                    }}
                  >
                    <div className={`text-sm font-medium p-1 ${
                      isToday(day) ? "bg-primary-600 text-white rounded-full w-7 h-7 flex items-center justify-center" : "text-gray-700"
                    }`}>
                      {format(day, "d")}
                    </div>
                    <div className="space-y-0.5 mt-1">
                      {dayEvents.slice(0, 3).map((event) => (
                        <div
                          key={event.id}
                          className={`text-xs px-1 py-0.5 rounded truncate text-white ${eventColorClass(event.color)}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDate(new Date(event.startDate));
                          }}
                          title={event.title}
                        >
                          {event.title}
                        </div>
                      ))}
                      {dayEvents.length > 3 && (
                        <div className="text-xs text-gray-500 px-1">+{dayEvents.length - 3} more</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>

      {/* Upcoming Events List */}
      <Card title={t.calendar.upcoming}>
        {events.length === 0 ? (
          <p className="text-gray-500 text-sm">{t.common.noResults}</p>
        ) : (
          <div className="space-y-2">
            {events
              .filter((e) => new Date(e.startDate) >= new Date())
              .slice(0, 10)
              .map((event) => (
                <div key={event.id} className={`p-3 rounded-lg event-${event.eventType} flex items-center justify-between`}>
                  <div>
                    <p className="font-medium text-sm">{event.title}</p>
                    <p className="text-xs text-gray-600">
                      {format(new Date(event.startDate), "MMM d, yyyy h:mm a")}
                      {event.lead && ` - ${event.lead.firstName} ${event.lead.lastName}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={event.color as "red" | "orange" | "yellow" | "green" | "blue"} size="sm">
                      {t.calendar.eventTypes[event.eventType as keyof typeof t.calendar.eventTypes]}
                    </Badge>
                    <button
                      onClick={() => handleDeleteEvent(event.id)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}
      </Card>

      {/* New Event Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={t.calendar.newEvent} size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label={t.calendar.eventTitle} required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Textarea label={t.calendar.eventDescription} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <Input label={t.calendar.startDate} type="datetime-local" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
            <Input label={t.calendar.endDate} type="datetime-local" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
          </div>
          <Select
            label={t.calendar.eventType}
            required
            value={form.eventType}
            onChange={(e) => setForm({ ...form, eventType: e.target.value })}
            options={[
              { value: "court_deadline", label: t.calendar.eventTypes.court_deadline },
              { value: "hearing", label: t.calendar.eventTypes.hearing },
              { value: "payment", label: t.calendar.eventTypes.payment },
              { value: "uscis", label: t.calendar.eventTypes.uscis },
              { value: "internal", label: t.calendar.eventTypes.internal },
            ]}
          />
          <Select
            label={t.leads.caseNumber}
            value={form.leadId}
            onChange={(e) => setForm({ ...form, leadId: e.target.value })}
            placeholder="-- Optional --"
            options={leads.map((l) => ({
              value: l.id,
              label: `${l.firstName} ${l.lastName} (${l.caseNumber || "N/A"})`,
            }))}
          />

          {/* Alert Settings */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">{t.calendar.alerts}</p>
            <div className="space-y-2">
              {[
                { key: "alert10Days", label: t.calendar.alert10Days },
                { key: "alert5Days", label: t.calendar.alert5Days },
                { key: "alert1Day", label: t.calendar.alert1Day },
                { key: "alertSameDay", label: t.calendar.alertSameDay },
              ].map((alert) => (
                <label key={alert.key} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form[alert.key as keyof typeof form] as boolean}
                    onChange={(e) => setForm({ ...form, [alert.key]: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  {alert.label}
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" type="button" onClick={() => setShowModal(false)}>{t.common.cancel}</Button>
            <Button type="submit" loading={saving}>{t.common.save}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function CalendarPage() {
  return (
    <AppLayout>
      <CalendarContent />
    </AppLayout>
  );
}
