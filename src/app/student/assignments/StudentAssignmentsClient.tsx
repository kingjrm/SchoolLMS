"use client";

import React from "react";
import { Upload, CheckCircle2, MessageSquare, Send, X } from "lucide-react";
import { PageHeader, StatusBadge, EmptyState } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";

interface AssignmentRow {
  id: number;
  title: string;
  description: string | null;
  dueDate: string;
  maxScore: number;
  course: { code: string; title: string };
  submissions: { id: number; submissionText: string | null; submissionFile: string | null; status: string; isLate: boolean; submittedAt: string }[];
  grades: { score: number | null; feedback: string | null }[];
  comments: { id: number; comment: string; createdAt: string; user: { firstName: string; lastName: string; role: string } }[];
}

export function StudentAssignmentsClient({ initial }: { initial: AssignmentRow[] }) {
  const [items, setItems] = React.useState(initial);
  const [active, setActive] = React.useState<AssignmentRow | null>(null);
  const [text, setText] = React.useState("");
  const [comment, setComment] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  async function submitWork(e: React.FormEvent) {
    e.preventDefault();
    if (!active) return;
    setSubmitting(true);
    const fd = new FormData();
    fd.append("assignmentId", String(active.id));
    fd.append("submissionText", text);
    if (file) fd.append("file", file);
    const res = await fetch("/api/submissions", { method: "POST", body: fd });
    const data = await res.json();
    setSubmitting(false);
    if (res.ok) {
      const updated = { ...active, submissions: [{ ...data.submission, submittedAt: data.submission.submittedAt }] };
      setItems(items.map((i) => (i.id === active.id ? updated : i)));
      setActive(updated);
      setText("");
      setFile(null);
    }
  }

  async function addComment(e: React.FormEvent) {
    e.preventDefault();
    if (!active || !comment.trim()) return;
    const res = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assignmentId: active.id, comment }),
    });
    const data = await res.json();
    if (res.ok) {
      const updated = { ...active, comments: [...active.comments, data.comment] };
      setItems(items.map((i) => (i.id === active.id ? updated : i)));
      setActive(updated);
      setComment("");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="My Assignments" subtitle="Submit coursework, upload files, and check instructor feedback" />

      {items.length === 0 ? (
        <EmptyState title="No assignments yet" description="Join a course to start receiving coursework." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((a) => {
            const sub = a.submissions[0];
            const grade = a.grades[0];
            return (
              <div key={a.id} className="card-elevated card-elevated-hover flex flex-col p-5">
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge variant="orange">{a.course.code}</StatusBadge>
                  <StatusBadge variant={grade ? "success" : sub ? "info" : "warning"}>
                    {grade ? `${grade.score}/${a.maxScore}` : sub ? "submitted" : "pending"}
                  </StatusBadge>
                </div>
                <h3 className="mt-2.5 text-lg font-extrabold text-[#01172a]">{a.title}</h3>
                <p className="mt-1 flex-1 text-sm text-slate-600 line-clamp-2">{a.description}</p>
                <p className="mt-3 text-xs text-slate-500">Due: {formatDateTime(a.dueDate)}</p>
                {grade?.feedback && (
                  <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                    Feedback: {grade.feedback}
                  </p>
                )}
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                    <MessageSquare className="h-3.5 w-3.5" /> {a.comments.length} comments
                  </span>
                  <button
                    onClick={() => setActive(a)}
                    className="rounded-lg bg-[#01172a] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#f97316]"
                  >
                    {sub ? "View / Resubmit" : "Submit Work"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {active && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <StatusBadge variant="orange">{active.course.code}</StatusBadge>
                <h3 className="mt-1.5 text-xl font-extrabold text-[#01172a]">{active.title}</h3>
                <p className="mt-1 text-xs text-slate-500">Due: {formatDateTime(active.dueDate)} • {active.maxScore} pts</p>
              </div>
              <button onClick={() => setActive(null)} className="rounded-lg p-1.5 hover:bg-slate-100"><X className="h-5 w-5" /></button>
            </div>

            <p className="text-sm leading-relaxed text-slate-700">{active.description}</p>

            {active.submissions[0] && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Submitted on {formatDateTime(active.submissions[0].submittedAt)}</span>
              </div>
            )}

            <form onSubmit={submitWork} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">Your Submission</p>
              <textarea
                rows={3}
                placeholder="Write your response or link your work..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="input-field"
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} className="text-xs text-slate-600" />
                <button type="submit" disabled={submitting} className="btn-brand inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-xs font-bold">
                  <Upload className="h-3.5 w-3.5" />
                  {submitting ? "Submitting..." : active.submissions[0] ? "Update Submission" : "Submit Assignment"}
                </button>
              </div>
            </form>

            <div className="space-y-3 border-t border-slate-100 pt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Comments</p>
              <div className="max-h-40 space-y-2 overflow-y-auto">
                {active.comments.map((c) => (
                  <div key={c.id} className="rounded-lg bg-slate-50 px-3 py-2 text-xs">
                    <span className="font-bold text-[#01172a]">{c.user.firstName} {c.user.lastName}</span>{" "}
                    <span className="uppercase text-[10px] font-bold text-[#f97316]">{c.user.role}</span>
                    <p className="mt-0.5 text-slate-700">{c.comment}</p>
                  </div>
                ))}
              </div>
              <form onSubmit={addComment} className="flex gap-2">
                <input placeholder="Add a private comment..." value={comment} onChange={(e) => setComment(e.target.value)} className="input-field py-2 text-xs" />
                <button type="submit" className="btn-brand rounded-xl px-4 py-2 text-xs font-bold">
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
