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
import Link from "next/link";
import { format } from "date-fns";

interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  street: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  caseType: string;
  caseSubtype: string | null;
  description: string | null;
  legalEvaluation: string | null;
  consultationDate: string | null;
  status: string;
  caseNumber: string | null;
  createdAt: string;
  assignedTo?: { id: string; name: string } | null;
  _count?: { events: number; todos: number; payments: number };
}

function LeadsContent() {
  const { t } = useLanguage();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterType, setFilterType] = useState("");

  // Form state
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    zip: "",
    caseType: "immigration",
    caseSubtype: "",
    description: "",
    legalEvaluation: "",
    consultationDate: "",
    status: "lead",
  });

  const fetchLeads = useCallback(async () => {
    const params = new URLSearchParams();
    if (searchTerm) params.set("search", searchTerm);
    if (filterStatus) params.set("status", filterStatus);
    if (filterType) params.set("caseType", filterType);

    const res = await fetch(`/api/leads?${params}`);
    const data = await res.json();
    setLeads(data);
    setLoading(false);
  }, [searchTerm, filterStatus, filterType]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const resetForm = () => {
    setForm({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      street: "",
      city: "",
      state: "",
      zip: "",
      caseType: "immigration",
      caseSubtype: "",
      description: "",
      legalEvaluation: "",
      consultationDate: "",
      status: "lead",
    });
    setEditingLead(null);
  };

  const openNewLead = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditLead = (lead: Lead) => {
    setEditingLead(lead);
    setForm({
      firstName: lead.firstName,
      lastName: lead.lastName,
      email: lead.email || "",
      phone: lead.phone || "",
      street: lead.street || "",
      city: lead.city || "",
      state: lead.state || "",
      zip: lead.zip || "",
      caseType: lead.caseType,
      caseSubtype: lead.caseSubtype || "",
      description: lead.description || "",
      legalEvaluation: lead.legalEvaluation || "",
      consultationDate: lead.consultationDate
        ? format(new Date(lead.consultationDate), "yyyy-MM-dd")
        : "",
      status: lead.status,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const url = editingLead ? `/api/leads/${editingLead.id}` : "/api/leads";
    const method = editingLead ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        caseSubtype: form.caseType === "immigration" ? form.caseSubtype : null,
      }),
    });

    if (res.ok) {
      setShowModal(false);
      resetForm();
      fetchLeads();
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this lead?")) return;
    await fetch(`/api/leads/${id}`, { method: "DELETE" });
    fetchLeads();
  };

  const statusBadgeVariant = (status: string) => {
    switch (status) {
      case "lead": return "default" as const;
      case "consultation_scheduled": return "info" as const;
      case "retained": return "success" as const;
      case "rejected": return "danger" as const;
      default: return "default" as const;
    }
  };

  const caseTypeOptions = [
    { value: "immigration", label: t.leads.caseTypes.immigration },
    { value: "family", label: t.leads.caseTypes.family },
    { value: "criminal", label: t.leads.caseTypes.criminal },
    { value: "other", label: t.leads.caseTypes.other },
  ];

  const subtypeOptions = [
    { value: "asylum", label: t.leads.subtypes.asylum },
    { value: "deportation", label: t.leads.subtypes.deportation },
    { value: "family_visa", label: t.leads.subtypes.family_visa },
    { value: "naturalization", label: t.leads.subtypes.naturalization },
    { value: "other", label: t.leads.subtypes.other },
  ];

  const statusOptions = [
    { value: "lead", label: t.leads.statuses.lead },
    { value: "consultation_scheduled", label: t.leads.statuses.consultation_scheduled },
    { value: "retained", label: t.leads.statuses.retained },
    { value: "rejected", label: t.leads.statuses.rejected },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t.leads.title}</h1>
        <Button onClick={openNewLead}>{t.leads.newLead}</Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <div className="flex-1 min-w-[200px]">
          <Input
            placeholder={t.common.search + "..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select
          options={[{ value: "", label: t.common.all }, ...statusOptions]}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        />
        <Select
          options={[{ value: "", label: t.common.all }, ...caseTypeOptions]}
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        />
      </div>

      {/* Leads Table */}
      <Card>
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : leads.length === 0 ? (
          <p className="text-center text-gray-500 py-8">{t.common.noResults}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-3 px-2 font-medium text-gray-500">{t.leads.caseNumber}</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-500">{t.leads.firstName}</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-500">{t.leads.lastName}</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-500">{t.leads.caseType}</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-500">{t.leads.status}</th>
                  <th className="text-left py-3 px-2 font-medium text-gray-500">{t.common.date}</th>
                  <th className="text-right py-3 px-2 font-medium text-gray-500">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3 px-2 font-mono text-xs">{lead.caseNumber}</td>
                    <td className="py-3 px-2">{lead.firstName}</td>
                    <td className="py-3 px-2">{lead.lastName}</td>
                    <td className="py-3 px-2">
                      {t.leads.caseTypes[lead.caseType as keyof typeof t.leads.caseTypes]}
                    </td>
                    <td className="py-3 px-2">
                      <Badge variant={statusBadgeVariant(lead.status)}>
                        {t.leads.statuses[lead.status as keyof typeof t.leads.statuses]}
                      </Badge>
                    </td>
                    <td className="py-3 px-2 text-gray-500">
                      {format(new Date(lead.createdAt), "MM/dd/yyyy")}
                    </td>
                    <td className="py-3 px-2 text-right space-x-2">
                      <Link href={`/clients/${lead.id}`}>
                        <Button variant="ghost" size="sm">{t.common.view}</Button>
                      </Link>
                      <Button variant="ghost" size="sm" onClick={() => openEditLead(lead)}>
                        {t.common.edit}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(lead.id)}>
                        {t.common.delete}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Lead Form Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); resetForm(); }}
        title={editingLead ? t.leads.editLead : t.leads.newLead}
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Info */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">{t.leads.personalInfo}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label={t.leads.firstName}
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                required
              />
              <Input
                label={t.leads.lastName}
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                required
              />
              <Input
                label={t.leads.email}
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <Input
                label={t.leads.phone}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">{t.leads.addressInfo}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label={t.leads.street}
                value={form.street}
                onChange={(e) => setForm({ ...form, street: e.target.value })}
                className="md:col-span-2"
              />
              <Input
                label={t.leads.city}
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label={t.leads.state}
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                />
                <Input
                  label={t.leads.zip}
                  value={form.zip}
                  onChange={(e) => setForm({ ...form, zip: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Case Info */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">{t.leads.caseInfo}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Select
                label={t.leads.caseType}
                options={caseTypeOptions}
                value={form.caseType}
                onChange={(e) => setForm({ ...form, caseType: e.target.value })}
                required
              />
              {form.caseType === "immigration" && (
                <Select
                  label={t.leads.caseSubtype}
                  options={subtypeOptions}
                  value={form.caseSubtype}
                  onChange={(e) => setForm({ ...form, caseSubtype: e.target.value })}
                  placeholder="-- Select --"
                />
              )}
              <Select
                label={t.leads.status}
                options={statusOptions}
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                required
              />
              <Input
                label={t.leads.consultationDate}
                type="date"
                value={form.consultationDate}
                onChange={(e) => setForm({ ...form, consultationDate: e.target.value })}
              />
            </div>
            <div className="mt-4 space-y-4">
              <Textarea
                label={t.leads.description}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
              />
              <Textarea
                label={t.leads.legalEvaluation}
                value={form.legalEvaluation}
                onChange={(e) => setForm({ ...form, legalEvaluation: e.target.value })}
                rows={3}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <Button variant="secondary" onClick={() => { setShowModal(false); resetForm(); }} type="button">
              {t.common.cancel}
            </Button>
            <Button type="submit" loading={saving}>
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function LeadsPage() {
  return (
    <AppLayout>
      <LeadsContent />
    </AppLayout>
  );
}
