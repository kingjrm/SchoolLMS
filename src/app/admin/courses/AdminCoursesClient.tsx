"use client";

import React from "react";
import { Plus, Trash2, RefreshCw, X } from "lucide-react";
import { PageHeader, StatusBadge } from "@/components/ui";

interface CourseRow {
  id: number;
  code: string;
  title: string;
  category: string | null;
  credits: number | null;
  maxStudents: number | null;
  joinCode: string | null;
  status: "active" | "archived";
  teacher: { id: number; firstName: string; lastName: string };
  term: { id: number; name: string };
  _count: { enrollments: number; assignments: number };
}

export function AdminCoursesClient({
  initialCourses,
  teachers,
  terms,
}: {
  initialCourses: CourseRow[];
  teachers: { id: number; firstName: string; lastName: string }[];
  terms: { id: number; name: string }[];
}) {
  const [courses, setCourses] = React.useState(initialCourses);
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({
    code: "",
    title: "",
    category: "Computer Science",
    description: "",
    credits: 3,
    maxStudents: 35,
    teacherId: teachers[0]?.id || 0,
    termId: terms[0]?.id || 0,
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
    if (!res.ok) return setError(data.error || "Failed to create course");
    setCourses([data.course, ...courses]);
    setOpen(false);
    setForm({ ...form, code: "", title: "", description: "" });
  }

  async function regenerateCode(id: number) {
    const res = await fetch(`/api/courses/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ regenerateCode: true }),
    });
    const data = await res.json();
    if (res.ok) setCourses(courses.map((c) => (c.id === id ? data.course : c)));
  }

  async function deleteCourse(id: number) {
    if (!confirm("Delete this course and its enrollments?")) return;
    const res = await fetch(`/api/courses/${id}`, { method: "DELETE" });
    if (res.ok) setCourses(courses.filter((c) => c.id !== id));
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Courses"
        subtitle="Create and oversee all active courses and invite codes"
        action={
          <button
            onClick={() => setOpen(true)}
            className="btn-brand inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold"
          >
            <Plus className="h-4 w-4" />
            New Course
          </button>
        }
      />

      <div className="card-elevated overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b-2 border-[#f97316] bg-[#01172a] text-xs uppercase tracking-wider text-white">
            <tr>
              <th className="px-5 py-3.5">Course</th>
              <th className="px-5 py-3.5">Instructor</th>
              <th className="px-5 py-3.5">Term</th>
              <th className="px-5 py-3.5">Join Code</th>
              <th className="px-5 py-3.5">Students</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {courses.map((c) => (
              <tr key={c.id} className="hover:bg-slate-50/80">
                <td className="px-5 py-3.5">
                  <p className="font-bold text-[#01172a]">{c.title}</p>
                  <p className="text-xs text-slate-500">
                    {c.code} • {c.credits ?? 3} credits
                  </p>
                </td>
                <td className="px-5 py-3.5 text-slate-700">
                  {c.teacher.firstName} {c.teacher.lastName}
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-600">{c.term.name}</td>
                <td className="px-5 py-3.5">
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1 font-mono text-xs font-bold text-[#9a3412]">
                    {c.joinCode || "—"}
                    <button onClick={() => regenerateCode(c.id)} title="Regenerate join code">
                      <RefreshCw className="h-3 w-3 hover:text-[#ea580c]" />
                    </button>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-xs font-semibold text-slate-700">
                  {c._count.enrollments} / {c.maxStudents ?? 35}
                </td>
                <td className="px-5 py-3.5">
                  <StatusBadge variant={c.status === "active" ? "success" : "neutral"}>{c.status}</StatusBadge>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    onClick={() => deleteCourse(c.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#01172a]">Create Course</h3>
              <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={createCourse} className="space-y-3.5">
              <div className="grid grid-cols-3 gap-3">
                <input required placeholder="Code (CS301)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="input-field" />
                <input required placeholder="Course title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field col-span-2" />
              </div>
              <textarea placeholder="Description" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
              <div className="grid grid-cols-2 gap-3">
                <select value={form.teacherId} onChange={(e) => setForm({ ...form, teacherId: Number(e.target.value) })} className="input-field">
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>
                  ))}
                </select>
                <select value={form.termId} onChange={(e) => setForm({ ...form, termId: Number(e.target.value) })} className="input-field">
                  {terms.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <input placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field" />
                <input type="number" min={1} placeholder="Credits" value={form.credits} onChange={(e) => setForm({ ...form, credits: Number(e.target.value) })} className="input-field" />
                <input type="number" min={1} placeholder="Max Students" value={form.maxStudents} onChange={(e) => setForm({ ...form, maxStudents: Number(e.target.value) })} className="input-field" />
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
