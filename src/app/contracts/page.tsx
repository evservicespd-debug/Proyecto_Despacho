"use client";

import React, { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useLanguage } from "@/i18n/LanguageContext";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { format } from "date-fns";
import Link from "next/link";

interface Contract {
  id: string;
  servicesEn: string;
  servicesEs: string;
  totalFee: number;
  paymentPlan: string | null;
  status: string;
  signedDate: string | null;
  createdAt: string;
  lead: {
    id: string;
    firstName: string;
    lastName: string;
    caseNumber: string;
  };
}

function ContractsContent() {
  const { t, language } = useLanguage();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/contracts")
      .then((res) => res.json())
      .then(setContracts)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const statusVariant = (status: string) => {
    switch (status) {
      case "signed": return "success" as const;
      case "sent": return "info" as const;
      case "draft": return "default" as const;
      case "cancelled": return "danger" as const;
      default: return "default" as const;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t.contracts.title}</h1>
      </div>

      <Card>
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
          </div>
        ) : contracts.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-8">{t.common.noResults}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-3 px-2 font-medium text-gray-500">{t.nav.clients}</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-500">
                    {language === "en" ? t.contracts.servicesEn : t.contracts.servicesEs}
                  </th>
                  <th className="text-left py-3 px-2 font-medium text-gray-500">{t.contracts.totalFee}</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-500">{t.common.status}</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-500">{t.common.date}</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-500">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody>
                {contracts.map((contract) => (
                  <tr key={contract.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-2">
                      <Link href={`/clients/${contract.lead.id}`} className="text-primary-600 hover:text-primary-700 font-medium">
                        {contract.lead.firstName} {contract.lead.lastName}
                      </Link>
                      <p className="text-xs text-gray-500 font-mono">{contract.lead.caseNumber}</p>
                    </td>
                    <td className="py-3 px-2 max-w-xs truncate">
                      {language === "en" ? contract.servicesEn : contract.servicesEs}
                    </td>
                    <td className="py-3 px-2 font-semibold">${contract.totalFee.toLocaleString()}</td>
                    <td className="py-3 px-2">
                      <Badge variant={statusVariant(contract.status)}>
                        {t.contracts.statuses[contract.status as keyof typeof t.contracts.statuses]}
                      </Badge>
                    </td>
                    <td className="py-3 px-2 text-gray-500">
                      {format(new Date(contract.createdAt), "MMM d, yyyy")}
                    </td>
                    <td className="py-3 px-2">
                      <Link href={`/clients/${contract.lead.id}`} className="text-primary-600 hover:text-primary-700 text-sm">
                        {t.common.view}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

export default function ContractsPage() {
  return (
    <AppLayout>
      <ContractsContent />
    </AppLayout>
  );
}
