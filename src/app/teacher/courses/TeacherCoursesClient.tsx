"use client";

import React from "react";
import { Plus, RefreshCw, Copy, Check, Users, FileText, X } from "lucide-react";
import { PageHeader, StatusBadge, EmptyState } from "@/components/ui";

interface TeacherCourse {
  id: number;
  code: string;
  title: string;
  description: string | null;
  category: string | null;
  joinCode: string | null;
  status: string;
  term: { id: number; name: string };
  _count: { enrollments: number; assignments: number; materials: number; quizzes: number };
}

export function TeacherCoursesClient({
  initialCourses,
  terms,
}: {
  initialCourses: TeacherCourse[];
  terms: { id: number; name: string }[];
}) {
  const [courses, setCourses] = React.useState(initialCourses);
  const [open, setOpen] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<number | null>(null);
  const [form, setForm] = React.useState({
    code: "",
    title: "",
    description: "",
    category: "Computer Science",
    termId: terms[0]?.id || 0,
    credits: 3,
    maxStudents: 35,
  });
  const [error, setError] = React.useState("");

  async function createCourse(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || "Could not create course");
    setCourses([{ ...data.course, _count: { enrollments: 0, assignments: 0, materials: 0, quizzes: 0 } }, ...courses]);
    setOpen(false);
    setForm({ ...form, code: "", title: "", description: "" });
  }

  async function regenerate(id: number) {
    const res = await fetch(`/api/courses/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ regenerateCode: true }),
    });
    const data = await res.json();
    if (res.ok) {
      setCourses(courses.map((c) => (c.id === id ? { ...c, joinCode: data.course.joinCode } : c)));
    }
  }

  function copyCode(id: number, code: string) {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Courses"
        subtitle="Manage your classes and share invite codes with students"
        action={
          <button onClick={() => setOpen(true)} className="btn-brand inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold">
            <Plus className="h-4 w-4" /> Create Course
          </button>
        }
      />

      {courses.length === 0 ? (
        <EmptyState title="No courses yet" description="Create your first course to receive an invite code for students." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <div key={c.id} className="card-elevated card-elevated-hover overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-[#01172a] to-[#f97316]" />
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <StatusBadge variant="orange">{c.code}</StatusBadge>
                  <span className="text-xs font-medium text-slate-500">{c.term.name}</span>
                </div>
                <h3 className="mt-3 text-lg font-extrabold text-[#01172a]">{c.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">{c.description || "No description provided."}</p>

                <div className="mt-4 flex items-center justify-between rounded-xl border border-orange-200 bg-orange-50/70 px-3.5 py-2.5">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Invite Code</p>
                    <p className="font-mono text-sm font-extrabold tracking-widest text-[#9a3412]">{c.joinCode || "NONE"}</p>
                  </div>
                  <div className="flex gap-1">
                    {c.joinCode && (
                      <button onClick={() => copyCode(c.id, c.joinCode!)} className="rounded-lg bg-white p-1.5 text-slate-600 hover:text-[#ea580c]">
                        {copiedId === c.id ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                      </button>
                    )}
                    <button onClick={() => regenerate(c.id)} className="rounded-lg bg-white p-1.5 text-slate-600 hover:text-[#ea580c]">
                      <RefreshCw className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3 text-xs font-semibold text-slate-600">
                  <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5 text-[#f97316]" /> {c._count.enrollments} students</span>
                  <span className="inline-flex items-center gap-1"><FileText className="h-3.5 w-3.5 text-[#f97316]" /> {c._count.assignments} assignments</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#01172a]">Create New Course</h3>
              <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 hover:bg-slate-100"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={createCourse} className="space-y-3.5">
              <div className="grid grid-cols-3 gap-3">
                <input required placeholder="Code (CS301)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="input-field" />
                <input required placeholder="Course Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field col-span-2" />
              </div>
              <textarea placeholder="Course description" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field" />
                <select value={form.termId} onChange={(e) => setForm({ ...form, termId: Number(e.target.value) })} className="input-field">
                  {terms.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold">Cancel</button>
                <button type="submit" className="btn-brand rounded-xl px-5 py-2 text-sm font-bold">Create Course</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
