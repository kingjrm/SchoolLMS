"use client";

import React from "react";
import { Upload, FileText, Trash2, Download } from "lucide-react";
import { PageHeader, StatusBadge, EmptyState } from "@/components/ui";
import { formatDate } from "@/lib/utils";

interface MaterialRow {
  id: number;
  title: string;
  description: string | null;
  filePath: string | null;
  fileType: string | null;
  uploadDate: string;
  course: { code: string; title: string };
}

export function TeacherMaterialsClient({
  courses,
  initial,
}: {
  courses: { id: number; code: string; title: string }[];
  initial: MaterialRow[];
}) {
  const [items, setItems] = React.useState(initial);
  const [courseId, setCourseId] = React.useState(String(courses[0]?.id || ""));
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);
  const [uploading, setUploading] = React.useState(false);

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    setUploading(true);
    const fd = new FormData();
    fd.append("courseId", courseId);
    fd.append("title", title);
    fd.append("description", description);
    if (file) fd.append("file", file);
    const res = await fetch("/api/materials", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(false);
    if (res.ok) {
      setItems([data.material, ...items]);
      setTitle("");
      setDescription("");
      setFile(null);
    }
  }

  async function remove(id: number) {
    await fetch(`/api/materials?id=${id}`, { method: "DELETE" });
    setItems(items.filter((i) => i.id !== id));
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Course Materials" subtitle="Upload lecture slides, PDFs, and study guides" />

      <form onSubmit={upload} className="card-elevated space-y-3.5 p-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className="input-field">
            {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
          </select>
          <input required placeholder="Material title" value={title} onChange={(e) => setTitle(e.target.value)} className="input-field sm:col-span-2" />
        </div>
        <input placeholder="Short description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} className="input-field" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} className="text-xs text-slate-600" />
          <button type="submit" disabled={uploading} className="btn-brand inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-sm font-bold">
            <Upload className="h-4 w-4" />
            {uploading ? "Uploading..." : "Upload Material"}
          </button>
        </div>
      </form>

      {items.length === 0 ? (
        <EmptyState title="No materials uploaded" description="Share lecture files and handouts with your students." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((m) => (
            <div key={m.id} className="card-elevated p-5">
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#f97316]">
                  <FileText className="h-5 w-5" />
                </div>
                <button onClick={() => remove(m.id)} className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <StatusBadge variant="orange">{m.course.code}</StatusBadge>
                <span className="text-[11px] font-bold uppercase text-slate-400">{m.fileType || "file"}</span>
              </div>
              <h3 className="mt-2 font-bold text-[#01172a]">{m.title}</h3>
              {m.description && <p className="mt-1 text-xs text-slate-500">{m.description}</p>}
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                <span>{formatDate(m.uploadDate)}</span>
                {m.filePath && (
                  <a href={m.filePath} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold text-[#ea580c] hover:underline">
                    <Download className="h-3.5 w-3.5" /> Open
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
