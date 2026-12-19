"use client";

import React from "react";
import { Plus, Trash2, CheckCircle2 } from "lucide-react";
import { PageHeader, StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/utils";

interface TermRow {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  _count: { courses: number };
}

export function AdminTermsClient({ initialTerms }: { initialTerms: TermRow[] }) {
  const [terms, setTerms] = React.useState(initialTerms);
  const [form, setForm] = React.useState({ name: "", startDate: "", endDate: "", isActive: true });
  const [error, setError] = React.useState("");

  async function addTerm(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/terms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || "Failed to create term");
    const refreshed = await fetch("/api/terms").then((r) => r.json());
    setTerms(refreshed.terms);
    setForm({ name: "", startDate: "", endDate: "", isActive: false });
  }

  async function activate(id: number) {
    await fetch("/api/terms", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive: true }),
    });
    setTerms(terms.map((t) => ({ ...t, isActive: t.id === id })));
  }

  async function remove(id: number) {
    const res = await fetch(`/api/terms?id=${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) return setError(data.error || "Could not delete term");
    setTerms(terms.filter((t) => t.id !== id));
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Academic Terms" subtitle="Configure semesters and set the active academic period" />

      <form onSubmit={addTerm} className="card-elevated grid gap-3 p-6 sm:grid-cols-4 sm:items-end">
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-600">Term Name</label>
          <input required placeholder="Fall 2026" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-600">Start Date</label>
          <input required type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="input-field" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-600">End Date</label>
          <input required type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="input-field" />
        </div>
        <button type="submit" className="btn-brand inline-flex h-[42px] items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-bold">
          <Plus className="h-4 w-4" /> Add Term
        </button>
        {error && <p className="sm:col-span-4 text-xs font-semibold text-rose-600">{error}</p>}
      </form>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {terms.map((t) => (
          <div key={t.id} className="card-elevated p-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-[#01172a]">{t.name}</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {formatDate(t.startDate)} — {formatDate(t.endDate)}
                </p>
              </div>
              <StatusBadge variant={t.isActive ? "success" : "neutral"}>
                {t.isActive ? "Active" : "Inactive"}
              </StatusBadge>
            </div>
            <p className="mt-3 text-xs font-semibold text-slate-600">{t._count.courses} linked courses</p>
            <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
              {!t.isActive && (
                <button
                  onClick={() => activate(t.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Set Active
                </button>
              )}
              <button
                onClick={() => remove(t.id)}
                className="ml-auto rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
