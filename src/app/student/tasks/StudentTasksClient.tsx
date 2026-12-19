"use client";

import React from "react";
import { Plus, Search, Trash2, CheckCircle2, Circle, CheckSquare } from "lucide-react";
import { PageHeader, StatusBadge, EmptyState } from "@/components/ui";
import { formatDate } from "@/lib/utils";

interface TaskRow {
  id: number;
  title: string;
  dueDate: string | null;
  priority: "low" | "medium" | "high";
  isCompleted: boolean;
}

export function StudentTasksClient({ initial }: { initial: TaskRow[] }) {
  const [tasks, setTasks] = React.useState(initial);
  const [search, setSearch] = React.useState("");
  const [priority, setPriority] = React.useState("all");
  const [status, setStatus] = React.useState("all");
  const [form, setForm] = React.useState({ title: "", dueDate: "", priority: "medium" as "low" | "medium" | "high" });

  const filtered = tasks.filter((t) => {
    const okQ = !search.trim() || t.title.toLowerCase().includes(search.trim().toLowerCase());
    const okP = priority === "all" || t.priority === priority;
    const okS =
      status === "all" ||
      (status === "completed" ? t.isCompleted : !t.isCompleted);
    return okQ && okP && okS;
  });

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, dueDate: form.dueDate || null }),
    });
    const data = await res.json();
    if (res.ok) {
      setTasks([data.task, ...tasks]);
      setForm({ title: "", dueDate: "", priority: "medium" });
    }
  }

  async function toggle(task: TaskRow) {
    const res = await fetch("/api/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: task.id, isCompleted: !task.isCompleted }),
    });
    if (res.ok) {
      setTasks(tasks.map((t) => (t.id === task.id ? { ...t, isCompleted: !t.isCompleted } : t)));
    }
  }

  async function remove(id: number) {
    await fetch(`/api/tasks?id=${id}`, { method: "DELETE" });
    setTasks(tasks.filter((t) => t.id !== id));
  }

  return (
    <div className="space-y-6">
      <PageHeader title="My Tasks" subtitle="Manage your personal study checklist and stay organized" />

      <form onSubmit={addTask} className="card-elevated grid gap-3 p-5 sm:grid-cols-12">
        <input required placeholder="Add a new task..." value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field sm:col-span-5" />
        <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="input-field sm:col-span-3" />
        <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as "low" | "medium" | "high" })} className="input-field sm:col-span-2">
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <button type="submit" className="btn-brand inline-flex items-center justify-center gap-1 rounded-xl px-4 py-2 text-sm font-bold sm:col-span-2">
          <Plus className="h-4 w-4" /> Add
        </button>
      </form>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Filter tasks..." className="input-field pl-10" />
        </div>
        <select value={priority} onChange={(e) => setPriority(e.target.value)} className="input-field w-40">
          <option value="all">All Priorities</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field w-40">
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={<CheckSquare className="h-7 w-7" />} title="No tasks found" description="Create a task above to start tracking your study goals." />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((t) => (
            <div key={t.id} className="card-elevated flex items-center justify-between gap-4 px-5 py-3.5">
              <div className="flex items-center gap-3">
                <button onClick={() => toggle(t)} className="text-slate-400 hover:text-[#f97316]">
                  {t.isCompleted ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <Circle className="h-5 w-5" />}
                </button>
                <div>
                  <p className={`text-sm font-semibold ${t.isCompleted ? "text-slate-400 line-through" : "text-[#01172a]"}`}>
                    {t.title}
                  </p>
                  {t.dueDate && <p className="text-xs text-slate-400">Due {formatDate(t.dueDate)}</p>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge variant={t.priority === "high" ? "danger" : t.priority === "medium" ? "warning" : "info"}>
                  {t.priority}
                </StatusBadge>
                <button onClick={() => remove(t.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
