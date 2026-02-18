"use client";

import React, { useEffect, useState, useCallback } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useLanguage } from "@/i18n/LanguageContext";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import Link from "next/link";

interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  caseType: string;
  caseSubtype: string | null;
  status: string;
  caseNumber: string | null;
  createdAt: string;
}

function ClientsContent() {
  const { t } = useLanguage();
  const [clients, setClients] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchClients = useCallback(() => {
    const params = new URLSearchParams();
    params.set("status", "retained");
    if (search) params.set("search", search);

    fetch(`/api/leads?${params}`)
      .then((res) => res.json())
      .then(setClients)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [search]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t.nav.clients}</h1>
        <div className="w-64">
          <Input
            placeholder={t.common.search + "..."}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <Card>
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
          </div>
        ) : clients.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-8">{t.common.noResults}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {clients.map((client) => (
              <Link
                key={client.id}
                href={`/clients/${client.id}`}
                className="block p-4 rounded-lg border border-gray-200 hover:border-primary-300 hover:shadow-sm transition-all"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-gray-900">
                      {client.firstName} {client.lastName}
                    </p>
                    <p className="text-sm text-gray-500 font-mono">{client.caseNumber}</p>
                  </div>
                  <Badge variant="success">{t.leads.statuses.retained}</Badge>
                </div>
                <div className="mt-3 space-y-1">
                  <p className="text-sm text-gray-600">
                    {t.leads.caseTypes[client.caseType as keyof typeof t.leads.caseTypes]}
                    {client.caseSubtype && ` - ${t.leads.subtypes[client.caseSubtype as keyof typeof t.leads.subtypes]}`}
                  </p>
                  {client.phone && <p className="text-sm text-gray-500">{client.phone}</p>}
                  {client.email && <p className="text-sm text-gray-500">{client.email}</p>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

export default function ClientsPage() {
  return (
    <AppLayout>
      <ClientsContent />
    </AppLayout>
  );
}
