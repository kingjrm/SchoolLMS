"use client";

import React from "react";
import { Plus, Trash2, CheckCircle2, FileText, X } from "lucide-react";
import { PageHeader, StatusBadge, EmptyState } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";

interface Submission {
  id: number;
  studentId: number;
  submissionText: string | null;
  submissionFile: string | null;
  status: string;
  isLate: boolean;
  submittedAt: string;
  student: { id: number; firstName: string; lastName: string; email: string };
}

interface AssignmentRow {
  id: number;
  courseId: number;
  title: string;
  description: string | null;
  dueDate: string;
  maxScore: number;
  course: { code: string; title: string };
  submissions: Submission[];
  grades: { studentId: number; score: number | null; feedback: string | null }[];
}

export function TeacherAssignmentsClient({
  courses,
  initial,
}: {
  courses: { id: number; code: string; title: string }[];
  initial: AssignmentRow[];
}) {
  const [items, setItems] = React.useState(initial);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<AssignmentRow | null>(null);
  const [gradeDraft, setGradeDraft] = React.useState<Record<number, { score: string; feedback: string }>>({});
  const [savedId, setSavedId] = React.useState<number | null>(null);
  const [form, setForm] = React.useState({
    courseId: courses[0]?.id || 0,
    title: "",
    description: "",
    dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 16),
    maxScore: 100,
  });

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/assignments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      setItems([data.assignment, ...items]);
      setCreateOpen(false);
      setForm({ ...form, title: "", description: "" });
    }
  }

  async function remove(id: number) {
    if (!confirm("Delete this assignment?")) return;
    await fetch(`/api/assignments?id=${id}`, { method: "DELETE" });
    setItems(items.filter((i) => i.id !== id));
  }

  async function saveGrade(assignmentId: number, studentId: number) {
    const draft = gradeDraft[studentId];
    if (!draft || draft.score === "") return;
    const res = await fetch("/api/grades", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        assignmentId,
        studentId,
        score: Number(draft.score),
        feedback: draft.feedback,
      }),
    });
    if (res.ok) {
      setSavedId(studentId);
      setTimeout(() => setSavedId(null), 1500);
      setItems((prev) =>
        prev.map((a) =>
          a.id !== assignmentId
            ? a
            : {
                ...a,
                submissions: a.submissions.map((s) =>
                  s.studentId === studentId ? { ...s, status: "graded" } : s
                ),
                grades: [
                  ...a.grades.filter((g) => g.studentId !== studentId),
                  { studentId, score: Number(draft.score), feedback: draft.feedback },
                ],
              }
        )
      );
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assignments"
        subtitle="Create coursework and grade student submissions"
        action={
          <button onClick={() => setCreateOpen(true)} className="btn-brand inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold">
            <Plus className="h-4 w-4" /> New Assignment
          </button>
        }
      />

      {items.length === 0 ? (
        <EmptyState title="No assignments yet" description="Create your first assignment to collect submissions." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((a) => (
            <div key={a.id} className="card-elevated flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StatusBadge variant="orange">{a.course.code}</StatusBadge>
                  <span className="text-xs font-semibold text-slate-500">{a.maxScore} pts</span>
                </div>
                <button onClick={() => remove(a.id)} className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <h3 className="mt-2.5 text-lg font-extrabold text-[#01172a]">{a.title}</h3>
              <p className="mt-1 flex-1 text-sm text-slate-600 line-clamp-2">{a.description}</p>
              <p className="mt-3 text-xs font-medium text-slate-500">Due: {formatDateTime(a.dueDate)}</p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs font-bold text-slate-700">
                  {a.submissions.length} submissions • {a.grades.length} graded
                </span>
                <button
                  onClick={() => {
                    const initialDraft: Record<number, { score: string; feedback: string }> = {};
                    a.submissions.forEach((s) => {
                      const g = a.grades.find((gr) => gr.studentId === s.studentId);
                      initialDraft[s.studentId] = {
                        score: g?.score != null ? String(g.score) : "",
                        feedback: g?.feedback || "",
                      };
                    });
                    setGradeDraft(initialDraft);
                    setSelected(a);
                  }}
                  className="rounded-lg bg-[#01172a] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#f97316]"
                >
                  Grade Submissions
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#01172a]">New Assignment</h3>
              <button onClick={() => setCreateOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={create} className="space-y-3.5">
              <select value={form.courseId} onChange={(e) => setForm({ ...form, courseId: Number(e.target.value) })} className="input-field">
                {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
              </select>
              <input required placeholder="Assignment Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" />
              <textarea rows={3} placeholder="Instructions & requirements..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
              <div className="grid grid-cols-2 gap-3">
                <input required type="datetime-local" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="input-field" />
                <input required type="number" min={1} placeholder="Max score" value={form.maxScore} onChange={(e) => setForm({ ...form, maxScore: Number(e.target.value) })} className="input-field" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setCreateOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold">Cancel</button>
                <button type="submit" className="btn-brand rounded-xl px-5 py-2 text-sm font-bold">Publish Assignment</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grading Drawer/Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs">
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-extrabold text-[#01172a]">{selected.title}</h3>
                <p className="text-xs text-slate-500">Max Score: {selected.maxScore} pts</p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg p-1.5 hover:bg-slate-100"><X className="h-5 w-5" /></button>
            </div>

            {selected.submissions.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">No student submissions yet.</p>
            ) : (
              <div className="space-y-4">
                {selected.submissions.map((s) => (
                  <div key={s.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-[#01172a]">{s.student.firstName} {s.student.lastName}</p>
                        <p className="text-xs text-slate-500">Submitted {formatDateTime(s.submittedAt)}</p>
                      </div>
                      <StatusBadge variant={s.status === "graded" ? "success" : s.isLate ? "danger" : "warning"}>
                        {s.isLate && s.status !== "graded" ? "late" : s.status}
                      </StatusBadge>
                    </div>
                    {s.submissionText && <p className="rounded-lg bg-white p-3 text-sm text-slate-700">{s.submissionText}</p>}
                    {s.submissionFile && (
                      <a href={s.submissionFile} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ea580c] hover:underline">
                        <FileText className="h-3.5 w-3.5" /> View Uploaded File
                      </a>
                    )}
                    <div className="grid gap-2 sm:grid-cols-4">
                      <input
                        type="number"
                        min={0}
                        max={selected.maxScore}
                        placeholder="Score"
                        value={gradeDraft[s.studentId]?.score ?? ""}
                        onChange={(e) =>
                          setGradeDraft({
                            ...gradeDraft,
                            [s.studentId]: { ...gradeDraft[s.studentId], score: e.target.value, feedback: gradeDraft[s.studentId]?.feedback || "" },
                          })
                        }
                        className="input-field"
                      />
                      <input
                        placeholder="Feedback comment..."
                        value={gradeDraft[s.studentId]?.feedback ?? ""}
                        onChange={(e) =>
                          setGradeDraft({
                            ...gradeDraft,
                            [s.studentId]: { ...gradeDraft[s.studentId], score: gradeDraft[s.studentId]?.score || "", feedback: e.target.value },
                          })
                        }
                        className="input-field sm:col-span-2"
                      />
                      <button
                        onClick={() => saveGrade(selected.id, s.studentId)}
                        className="btn-brand inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-bold"
                      >
                        {savedId === s.studentId ? <><CheckCircle2 className="h-3.5 w-3.5" /> Saved</> : "Save Grade"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
