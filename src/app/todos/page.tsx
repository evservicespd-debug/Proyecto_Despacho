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
import { format, isToday, isPast } from "date-fns";

interface Todo {
  id: string;
  title: string;
  description: string | null;
  dueDate: string | null;
  priority: string;
  status: string;
  completedAt: string | null;
  lead: { id: string; firstName: string; lastName: string; caseNumber: string } | null;
  assignedTo: { id: string; name: string } | null;
}

interface LeadOption {
  id: string;
  firstName: string;
  lastName: string;
  caseNumber: string | null;
}

function TodosContent() {
  const { t } = useLanguage();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [leads, setLeads] = useState<LeadOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState("");
  const [filterPriority, setFilterPriority] = useState("");
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    dueDate: "",
    priority: "medium",
    leadId: "",
  });

  const fetchTodos = useCallback(() => {
    const params = new URLSearchParams();
    if (filterStatus) params.set("status", filterStatus);
    if (filterPriority) params.set("priority", filterPriority);

    fetch(`/api/todos?${params}`)
      .then((res) => res.json())
      .then(setTodos)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filterStatus, filterPriority]);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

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
      const res = await fetch("/api/todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          leadId: form.leadId || null,
          status: "pending",
        }),
      });
      if (res.ok) {
        setShowModal(false);
        setForm({ title: "", description: "", dueDate: "", priority: "medium", leadId: "" });
        fetchTodos();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (todo: Todo) => {
    const newStatus = todo.status === "completed" ? "pending" : "completed";
    await fetch(`/api/todos/${todo.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    fetchTodos();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/todos/${id}`, { method: "DELETE" });
    fetchTodos();
  };

  const priorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "danger" as const;
      case "high": return "warning" as const;
      case "medium": return "info" as const;
      case "low": return "default" as const;
      default: return "default" as const;
    }
  };

  const isOverdue = (todo: Todo) => {
    return todo.dueDate && isPast(new Date(todo.dueDate)) && todo.status !== "completed";
  };

  const isDueToday = (todo: Todo) => {
    return todo.dueDate && isToday(new Date(todo.dueDate));
  };

  // Group todos
  const overdueTodos = todos.filter((t) => isOverdue(t));
  const todayTodos = todos.filter((t) => isDueToday(t) && !isOverdue(t));
  const pendingTodos = todos.filter(
    (t) => t.status !== "completed" && !isOverdue(t) && !isDueToday(t)
  );
  const completedTodos = todos.filter((t) => t.status === "completed");

  const renderTodoItem = (todo: Todo) => (
    <div
      key={todo.id}
      className={`flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors ${
        isOverdue(todo) ? "bg-red-50" : ""
      }`}
    >
      <input
        type="checkbox"
        checked={todo.status === "completed"}
        onChange={() => handleToggleStatus(todo)}
        className="mt-1 h-4 w-4 rounded border-gray-300"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className={`text-sm font-medium ${todo.status === "completed" ? "line-through text-gray-400" : "text-gray-900"}`}>
            {todo.title}
          </p>
          <Badge variant={priorityColor(todo.priority)} size="sm">
            {t.todos.priorities[todo.priority as keyof typeof t.todos.priorities]}
          </Badge>
        </div>
        {todo.description && (
          <p className="text-xs text-gray-500 mt-0.5 truncate">{todo.description}</p>
        )}
        <div className="flex items-center gap-3 mt-1">
          {todo.dueDate && (
            <span className={`text-xs ${isOverdue(todo) ? "text-red-600 font-medium" : "text-gray-500"}`}>
              {format(new Date(todo.dueDate), "MMM d, yyyy")}
            </span>
          )}
          {todo.lead && (
            <span className="text-xs text-gray-500">
              {todo.lead.firstName} {todo.lead.lastName}
            </span>
          )}
        </div>
      </div>
      <button onClick={() => handleDelete(todo.id)} className="text-gray-400 hover:text-red-500 flex-shrink-0">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t.todos.title}</h1>
        <Button onClick={() => setShowModal(true)}>{t.todos.newTodo}</Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <Select
          options={[
            { value: "", label: t.common.all },
            { value: "pending", label: t.todos.statuses.pending },
            { value: "in_progress", label: t.todos.statuses.in_progress },
            { value: "completed", label: t.todos.statuses.completed },
          ]}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        />
        <Select
          options={[
            { value: "", label: t.common.all },
            { value: "urgent", label: t.todos.priorities.urgent },
            { value: "high", label: t.todos.priorities.high },
            { value: "medium", label: t.todos.priorities.medium },
            { value: "low", label: t.todos.priorities.low },
          ]}
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Overdue */}
          {overdueTodos.length > 0 && (
            <Card title={`${t.todos.overdue} (${overdueTodos.length})`}>
              <div className="space-y-1">{overdueTodos.map(renderTodoItem)}</div>
            </Card>
          )}

          {/* Due Today */}
          {todayTodos.length > 0 && (
            <Card title={`${t.todos.dueToday} (${todayTodos.length})`}>
              <div className="space-y-1">{todayTodos.map(renderTodoItem)}</div>
            </Card>
          )}

          {/* Pending / Upcoming */}
          <Card title={`${t.todos.upcoming} (${pendingTodos.length})`}>
            {pendingTodos.length === 0 ? (
              <p className="text-gray-500 text-sm">{t.common.noResults}</p>
            ) : (
              <div className="space-y-1">{pendingTodos.map(renderTodoItem)}</div>
            )}
          </Card>

          {/* Completed */}
          {completedTodos.length > 0 && (
            <Card title={`${t.todos.statuses.completed} (${completedTodos.length})`}>
              <div className="space-y-1">{completedTodos.map(renderTodoItem)}</div>
            </Card>
          )}
        </div>
      )}

      {/* New Todo Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={t.todos.newTodo}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label={t.todos.taskTitle} required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Textarea label={t.todos.taskDescription} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Input label={t.todos.dueDate} type="datetime-local" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          <Select
            label={t.todos.priority}
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value })}
            options={[
              { value: "low", label: t.todos.priorities.low },
              { value: "medium", label: t.todos.priorities.medium },
              { value: "high", label: t.todos.priorities.high },
              { value: "urgent", label: t.todos.priorities.urgent },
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
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" type="button" onClick={() => setShowModal(false)}>{t.common.cancel}</Button>
            <Button type="submit" loading={saving}>{t.common.save}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function TodosPage() {
  return (
    <AppLayout>
      <TodosContent />
    </AppLayout>
  );
}
