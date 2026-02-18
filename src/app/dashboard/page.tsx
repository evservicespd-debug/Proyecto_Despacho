"use client";

import React, { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useLanguage } from "@/i18n/LanguageContext";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import { format } from "date-fns";

interface DashboardData {
  stats: {
    totalLeads: number;
    activeClients: number;
    pendingPayments: number;
    pendingPaymentAmount: number;
    upcomingDeadlines: number;
  };
  recentLeads: Array<{
    id: string;
    firstName: string;
    lastName: string;
    caseType: string;
    status: string;
    caseNumber: string;
    createdAt: string;
  }>;
  todaysTasks: Array<{
    id: string;
    title: string;
    priority: string;
    lead?: { firstName: string; lastName: string } | null;
  }>;
  upcomingEvents: Array<{
    id: string;
    title: string;
    startDate: string;
    eventType: string;
    color: string;
    lead?: { firstName: string; lastName: string; caseNumber: string } | null;
  }>;
  casesByType: Array<{
    caseType: string;
    _count: number;
  }>;
}

function DashboardContent() {
  const { t } = useLanguage();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!data) return null;

  const statusBadgeVariant = (status: string) => {
    switch (status) {
      case "lead": return "default" as const;
      case "consultation_scheduled": return "info" as const;
      case "retained": return "success" as const;
      case "rejected": return "danger" as const;
      default: return "default" as const;
    }
  };

  const eventColorVariant = (color: string) => {
    switch (color) {
      case "red": return "red" as const;
      case "orange": return "orange" as const;
      case "yellow": return "yellow" as const;
      case "green": return "green" as const;
      case "blue": return "blue" as const;
      default: return "default" as const;
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">{t.dashboard.title}</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-sm text-gray-500">{t.dashboard.totalLeads}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{data.stats.totalLeads}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-sm text-gray-500">{t.dashboard.activeClients}</p>
          <p className="text-3xl font-bold text-green-600 mt-1">{data.stats.activeClients}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-sm text-gray-500">{t.dashboard.pendingPayments}</p>
          <p className="text-3xl font-bold text-yellow-600 mt-1">{data.stats.pendingPayments}</p>
          <p className="text-sm text-gray-400">${data.stats.pendingPaymentAmount.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <p className="text-sm text-gray-500">{t.dashboard.upcomingDeadlines}</p>
          <p className="text-3xl font-bold text-red-600 mt-1">{data.stats.upcomingDeadlines}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Leads */}
        <Card title={t.dashboard.recentLeads}>
          {data.recentLeads.length === 0 ? (
            <p className="text-gray-500 text-sm">{t.common.noResults}</p>
          ) : (
            <div className="space-y-3">
              {data.recentLeads.map((lead) => (
                <Link
                  key={lead.id}
                  href={`/clients/${lead.id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {lead.firstName} {lead.lastName}
                    </p>
                    <p className="text-sm text-gray-500">
                      {lead.caseNumber} &middot; {t.leads.caseTypes[lead.caseType as keyof typeof t.leads.caseTypes]}
                    </p>
                  </div>
                  <Badge variant={statusBadgeVariant(lead.status)}>
                    {t.leads.statuses[lead.status as keyof typeof t.leads.statuses]}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>

        {/* Upcoming Events */}
        <Card title={t.dashboard.upcomingEvents}>
          {data.upcomingEvents.length === 0 ? (
            <p className="text-gray-500 text-sm">{t.common.noResults}</p>
          ) : (
            <div className="space-y-3">
              {data.upcomingEvents.map((event) => (
                <div
                  key={event.id}
                  className={`p-3 rounded-lg event-${event.eventType}`}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-gray-900">{event.title}</p>
                    <Badge variant={eventColorVariant(event.color)} size="sm">
                      {t.calendar.eventTypes[event.eventType as keyof typeof t.calendar.eventTypes]}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    {format(new Date(event.startDate), "MMM d, yyyy h:mm a")}
                    {event.lead && ` - ${event.lead.firstName} ${event.lead.lastName}`}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Today's Tasks */}
        <Card title={t.dashboard.todaysTasks}>
          {data.todaysTasks.length === 0 ? (
            <p className="text-gray-500 text-sm">{t.common.noResults}</p>
          ) : (
            <div className="space-y-2">
              {data.todaysTasks.map((task) => (
                <div key={task.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                  <span className={`inline-block w-2 h-2 rounded-full ${
                    task.priority === "urgent" ? "bg-red-500" :
                    task.priority === "high" ? "bg-orange-500" :
                    task.priority === "medium" ? "bg-blue-500" : "bg-gray-400"
                  }`} />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{task.title}</p>
                    {task.lead && (
                      <p className="text-xs text-gray-500">
                        {task.lead.firstName} {task.lead.lastName}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Cases by Type */}
        <Card title={t.dashboard.casesByType}>
          {data.casesByType.length === 0 ? (
            <p className="text-gray-500 text-sm">{t.common.noResults}</p>
          ) : (
            <div className="space-y-3">
              {data.casesByType.map((item) => (
                <div key={item.caseType} className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">
                    {t.leads.caseTypes[item.caseType as keyof typeof t.leads.caseTypes]}
                  </span>
                  <span className="text-sm font-semibold text-gray-900">{item._count}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AppLayout>
      <DashboardContent />
    </AppLayout>
  );
}
