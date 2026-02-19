"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { useLanguage } from "@/i18n/LanguageContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Modal } from "@/components/ui/Modal";
import { format } from "date-fns";

interface LeadDetail {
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
  assignedTo: { id: string; name: string } | null;
  contract: {
    id: string;
    servicesEn: string;
    servicesEs: string;
    totalFee: number;
    status: string;
  } | null;
  events: Array<{
    id: string;
    title: string;
    startDate: string;
    eventType: string;
    color: string;
  }>;
  todos: Array<{
    id: string;
    title: string;
    dueDate: string | null;
    priority: string;
    status: string;
  }>;
  payments: Array<{
    id: string;
    amount: number;
    dueDate: string;
    paidDate: string | null;
    status: string;
  }>;
  documents: Array<{
    id: string;
    name: string;
    type: string;
    createdAt: string;
  }>;
}

function ClientDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { t, language } = useLanguage();
  const [lead, setLead] = useState<LeadDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [showContractModal, setShowContractModal] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showTodoModal, setShowTodoModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editForm, setEditForm] = useState({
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

  const [contractForm, setContractForm] = useState({
    servicesEn: "",
    servicesEs: "",
    totalFee: 0,
    paymentPlan: "",
  });

  const [eventForm, setEventForm] = useState({
    title: "",
    description: "",
    startDate: "",
    endDate: "",
    allDay: false,
    eventType: "internal",
  });

  const [todoForm, setTodoForm] = useState({
    title: "",
    description: "",
    dueDate: "",
    priority: "medium",
  });

  const fetchLead = useCallback(() => {
    fetch(`/api/leads/${params.id}`)
      .then((res) => res.json())
      .then((data) => {
        setLead(data);
        setEditForm({
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email || "",
          phone: data.phone || "",
          street: data.street || "",
          city: data.city || "",
          state: data.state || "",
          zip: data.zip || "",
          caseType: data.caseType,
          caseSubtype: data.caseSubtype || "",
          description: data.description || "",
          legalEvaluation: data.legalEvaluation || "",
          consultationDate: data.consultationDate
            ? data.consultationDate.slice(0, 16)
            : "",
          status: data.status,
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [params.id]);

  useEffect(() => {
    fetchLead();
  }, [fetchLead]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch(`/api/leads/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      setEditing(false);
      fetchLead();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this record?")) {
      await fetch(`/api/leads/${params.id}`, { method: "DELETE" });
      router.push("/leads");
    }
  };

  const handleCreateContract = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await fetch("/api/contracts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadId: params.id,
          servicesEn: contractForm.servicesEn,
          servicesEs: contractForm.servicesEs,
          totalFee: contractForm.totalFee,
          paymentPlan: contractForm.paymentPlan,
          status: "draft",
        }),
      });
      setShowContractModal(false);
      fetchLead();
    } finally {
      setSaving(false);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...eventForm, leadId: params.id }),
      });
      setShowEventModal(false);
      setEventForm({
        title: "",
        description: "",
        startDate: "",
        endDate: "",
        allDay: false,
        eventType: "internal",
      });
      fetchLead();
    } finally {
      setSaving(false);
    }
  };

  const handleCreateTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...todoForm,
          leadId: params.id,
          status: "pending",
        }),
      });
      setShowTodoModal(false);
      setTodoForm({
        title: "",
        description: "",
        dueDate: "",
        priority: "medium",
      });
      fetchLead();
    } finally {
      setSaving(false);
    }
  };

  const statusBadgeVariant = (status: string) => {
    switch (status) {
      case "lead":
        return "default" as const;
      case "consultation_scheduled":
        return "info" as const;
      case "retained":
        return "success" as const;
      case "rejected":
        return "danger" as const;
      default:
        return "default" as const;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!lead) return <p>Not found</p>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <button
            onClick={() => router.back()}
            className="text-sm text-gray-500 hover:text-gray-700 mb-2 flex items-center gap-1"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            {t.common.back}
          </button>
          <h1 className="text-2xl font-bold text-gray-900">
            {lead.firstName} {lead.lastName}
          </h1>
          <p className="text-sm text-gray-500">
            {lead.caseNumber} &middot;{" "}
            {t.leads.caseTypes[lead.caseType as keyof typeof t.leads.caseTypes]}
            {lead.caseSubtype &&
              ` - ${t.leads.subtypes[lead.caseSubtype as keyof typeof t.leads.subtypes]}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={statusBadgeVariant(lead.status)} size="md">
            {t.leads.statuses[lead.status as keyof typeof t.leads.statuses]}
          </Badge>
          {!editing ? (
            <Button variant="outline" onClick={() => setEditing(true)}>
              {t.common.edit}
            </Button>
          ) : (
            <>
              <Button variant="secondary" onClick={() => setEditing(false)}>
                {t.common.cancel}
              </Button>
              <Button loading={saving} onClick={handleSave}>
                {t.common.save}
              </Button>
            </>
          )}
          <Button variant="danger" onClick={handleDelete}>
            {t.common.delete}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card title={t.leads.personalInfo}>
            {editing ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input label={t.leads.firstName} value={editForm.firstName} onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })} />
                <Input label={t.leads.lastName} value={editForm.lastName} onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })} />
                <Input label={t.leads.email} value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
                <Input label={t.leads.phone} value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
                <Input label={t.leads.street} value={editForm.street} onChange={(e) => setEditForm({ ...editForm, street: e.target.value })} />
                <Input label={t.leads.city} value={editForm.city} onChange={(e) => setEditForm({ ...editForm, city: e.target.value })} />
                <Input label={t.leads.state} value={editForm.state} onChange={(e) => setEditForm({ ...editForm, state: e.target.value })} />
                <Input label={t.leads.zip} value={editForm.zip} onChange={(e) => setEditForm({ ...editForm, zip: e.target.value })} />
                <Select
                  label={t.leads.status}
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                  options={[
                    { value: "lead", label: t.leads.statuses.lead },
                    { value: "consultation_scheduled", label: t.leads.statuses.consultation_scheduled },
                    { value: "retained", label: t.leads.statuses.retained },
                    { value: "rejected", label: t.leads.statuses.rejected },
                  ]}
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">{t.leads.email}:</span>{" "}
                  <span className="ml-2">{lead.email || "-"}</span>
                </div>
                <div>
                  <span className="text-gray-500">{t.leads.phone}:</span>{" "}
                  <span className="ml-2">{lead.phone || "-"}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-gray-500">{t.leads.addressInfo}:</span>{" "}
                  <span className="ml-2">
                    {[lead.street, lead.city, lead.state, lead.zip].filter(Boolean).join(", ") || "-"}
                  </span>
                </div>
              </div>
            )}
          </Card>

          <Card title={t.leads.caseInfo}>
            {editing ? (
              <div className="space-y-4">
                <Textarea label={t.leads.description} value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} />
                <Textarea label={t.leads.legalEvaluation} value={editForm.legalEvaluation} onChange={(e) => setEditForm({ ...editForm, legalEvaluation: e.target.value })} />
              </div>
            ) : (
              <div className="space-y-4 text-sm">
                <div>
                  <p className="text-gray-500 font-medium">{t.leads.description}</p>
                  <p className="mt-1 whitespace-pre-wrap">{lead.description || "-"}</p>
                </div>
                <div>
                  <p className="text-gray-500 font-medium">{t.leads.legalEvaluation}</p>
                  <p className="mt-1 whitespace-pre-wrap">{lead.legalEvaluation || "-"}</p>
                </div>
              </div>
            )}
          </Card>

          {/* Events */}
          <Card
            title={t.calendar.title}
            action={
              <Button size="sm" onClick={() => setShowEventModal(true)}>
                {t.calendar.newEvent}
              </Button>
            }
          >
            {lead.events.length === 0 ? (
              <p className="text-gray-500 text-sm">{t.common.noResults}</p>
            ) : (
              <div className="space-y-2">
                {lead.events.map((event) => (
                  <div key={event.id} className={`p-3 rounded-lg event-${event.eventType}`}>
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm">{event.title}</span>
                      <Badge variant={event.color as "red" | "orange" | "yellow" | "green" | "blue"} size="sm">
                        {t.calendar.eventTypes[event.eventType as keyof typeof t.calendar.eventTypes]}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      {format(new Date(event.startDate), "MMM d, yyyy h:mm a")}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Todos */}
          <Card
            title={t.todos.title}
            action={
              <Button size="sm" onClick={() => setShowTodoModal(true)}>
                {t.todos.newTodo}
              </Button>
            }
          >
            {lead.todos.length === 0 ? (
              <p className="text-gray-500 text-sm">{t.common.noResults}</p>
            ) : (
              <div className="space-y-2">
                {lead.todos.map((todo) => (
                  <div key={todo.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={todo.status === "completed"}
                      onChange={async () => {
                        await fetch(`/api/todos/${todo.id}`, {
                          method: "PUT",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            status: todo.status === "completed" ? "pending" : "completed",
                          }),
                        });
                        fetchLead();
                      }}
                      className="h-4 w-4 rounded border-gray-300"
                    />
                    <span className={`flex-1 text-sm ${todo.status === "completed" ? "line-through text-gray-400" : ""}`}>
                      {todo.title}
                    </span>
                    <Badge
                      variant={
                        todo.priority === "urgent"
                          ? "danger"
                          : todo.priority === "high"
                          ? "warning"
                          : "default"
                      }
                      size="sm"
                    >
                      {t.todos.priorities[todo.priority as keyof typeof t.todos.priorities]}
                    </Badge>
                    {todo.dueDate && (
                      <span className="text-xs text-gray-500">
                        {format(new Date(todo.dueDate), "MMM d")}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Contract */}
          <Card title={t.contracts.title}>
            {lead.contract ? (
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-500">
                    {language === "en" ? t.contracts.servicesEn : t.contracts.servicesEs}
                  </p>
                  <p className="mt-1">
                    {language === "en" ? lead.contract.servicesEn : lead.contract.servicesEs}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">{t.contracts.totalFee}</p>
                  <p className="text-lg font-semibold">
                    ${lead.contract.totalFee.toLocaleString()}
                  </p>
                </div>
                <Badge variant={lead.contract.status === "signed" ? "success" : "default"}>
                  {t.contracts.statuses[lead.contract.status as keyof typeof t.contracts.statuses]}
                </Badge>
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-gray-500 mb-3">{t.common.noResults}</p>
                <Button size="sm" onClick={() => setShowContractModal(true)}>
                  {t.contracts.newContract}
                </Button>
              </div>
            )}
          </Card>

          {/* Payments */}
          <Card title={t.payments.title}>
            {lead.payments.length === 0 ? (
              <p className="text-gray-500 text-sm">{t.common.noResults}</p>
            ) : (
              <div className="space-y-2">
                {lead.payments.map((payment) => (
                  <div key={payment.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50">
                    <div>
                      <p className="text-sm font-medium">${payment.amount.toLocaleString()}</p>
                      <p className="text-xs text-gray-500">
                        {format(new Date(payment.dueDate), "MMM d, yyyy")}
                      </p>
                    </div>
                    <Badge
                      variant={
                        payment.status === "paid"
                          ? "success"
                          : payment.status === "overdue"
                          ? "danger"
                          : "warning"
                      }
                    >
                      {t.payments.statuses[payment.status as keyof typeof t.payments.statuses]}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Quick Info */}
          <Card title="Info">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">{t.leads.consultationDate}</span>
                <span>
                  {lead.consultationDate
                    ? format(new Date(lead.consultationDate), "MMM d, yyyy")
                    : "-"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">{t.leads.assignedTo}</span>
                <span>{lead.assignedTo?.name || "-"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">{t.common.date}</span>
                <span>{format(new Date(lead.createdAt), "MMM d, yyyy")}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Contract Modal */}
      <Modal isOpen={showContractModal} onClose={() => setShowContractModal(false)} title={t.contracts.newContract} size="lg">
        <form onSubmit={handleCreateContract} className="space-y-4">
          <Textarea label={t.contracts.servicesEn} required value={contractForm.servicesEn} onChange={(e) => setContractForm({ ...contractForm, servicesEn: e.target.value })} placeholder="Legal services to be provided..." />
          <Textarea label={t.contracts.servicesEs} required value={contractForm.servicesEs} onChange={(e) => setContractForm({ ...contractForm, servicesEs: e.target.value })} placeholder="Servicios legales a proveer..." />
          <Input label={t.contracts.totalFee} type="number" required min="0" step="0.01" value={contractForm.totalFee || ""} onChange={(e) => setContractForm({ ...contractForm, totalFee: parseFloat(e.target.value) || 0 })} />
          <Textarea label={t.contracts.paymentPlan} value={contractForm.paymentPlan} onChange={(e) => setContractForm({ ...contractForm, paymentPlan: e.target.value })} placeholder="Payment schedule details..." />
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" type="button" onClick={() => setShowContractModal(false)}>{t.common.cancel}</Button>
            <Button type="submit" loading={saving}>{t.common.save}</Button>
          </div>
        </form>
      </Modal>

      {/* Event Modal */}
      <Modal isOpen={showEventModal} onClose={() => setShowEventModal(false)} title={t.calendar.newEvent} size="lg">
        <form onSubmit={handleCreateEvent} className="space-y-4">
          <Input label={t.calendar.eventTitle} required value={eventForm.title} onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })} />
          <Textarea label={t.calendar.eventDescription} value={eventForm.description} onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <Input label={t.calendar.startDate} type="datetime-local" required value={eventForm.startDate} onChange={(e) => setEventForm({ ...eventForm, startDate: e.target.value })} />
            <Input label={t.calendar.endDate} type="datetime-local" value={eventForm.endDate} onChange={(e) => setEventForm({ ...eventForm, endDate: e.target.value })} />
          </div>
          <Select
            label={t.calendar.eventType}
            required
            value={eventForm.eventType}
            onChange={(e) => setEventForm({ ...eventForm, eventType: e.target.value })}
            options={[
              { value: "court_deadline", label: t.calendar.eventTypes.court_deadline },
              { value: "hearing", label: t.calendar.eventTypes.hearing },
              { value: "payment", label: t.calendar.eventTypes.payment },
              { value: "uscis", label: t.calendar.eventTypes.uscis },
              { value: "internal", label: t.calendar.eventTypes.internal },
            ]}
          />
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" type="button" onClick={() => setShowEventModal(false)}>{t.common.cancel}</Button>
            <Button type="submit" loading={saving}>{t.common.save}</Button>
          </div>
        </form>
      </Modal>

      {/* Todo Modal */}
      <Modal isOpen={showTodoModal} onClose={() => setShowTodoModal(false)} title={t.todos.newTodo}>
        <form onSubmit={handleCreateTodo} className="space-y-4">
          <Input label={t.todos.taskTitle} required value={todoForm.title} onChange={(e) => setTodoForm({ ...todoForm, title: e.target.value })} />
          <Textarea label={t.todos.taskDescription} value={todoForm.description} onChange={(e) => setTodoForm({ ...todoForm, description: e.target.value })} />
          <Input label={t.todos.dueDate} type="datetime-local" value={todoForm.dueDate} onChange={(e) => setTodoForm({ ...todoForm, dueDate: e.target.value })} />
          <Select
            label={t.todos.priority}
            value={todoForm.priority}
            onChange={(e) => setTodoForm({ ...todoForm, priority: e.target.value })}
            options={[
              { value: "low", label: t.todos.priorities.low },
              { value: "medium", label: t.todos.priorities.medium },
              { value: "high", label: t.todos.priorities.high },
              { value: "urgent", label: t.todos.priorities.urgent },
            ]}
          />
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" type="button" onClick={() => setShowTodoModal(false)}>{t.common.cancel}</Button>
            <Button type="submit" loading={saving}>{t.common.save}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function ClientDetailPage() {
  return (
    <AppLayout>
      <ClientDetailContent />
    </AppLayout>
  );
}
