"use client";

import React from "react";
import { Pin, Trash2, Link2, Image as ImageIcon, Plus } from "lucide-react";
import { PageHeader, StatusBadge, EmptyState } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";

interface AnnouncementItem {
  id: number;
  title: string;
  content: string;
  imagePath: string | null;
  externalLink: string | null;
  pinned: boolean;
  postedAt: string;
  course: { code: string; title: string };
}

export function TeacherAnnouncementsClient({
  courses,
  initial,
}: {
  courses: { id: number; code: string; title: string }[];
  initial: AnnouncementItem[];
}) {
  const [items, setItems] = React.useState(initial);
  const [courseId, setCourseId] = React.useState(String(courses[0]?.id || ""));
  const [title, setTitle] = React.useState("");
  const [content, setContent] = React.useState("");
  const [externalLink, setExternalLink] = React.useState("");
  const [pinned, setPinned] = React.useState(false);
  const [image, setImage] = React.useState<File | null>(null);
  const [error, setError] = React.useState("");
  const [posting, setPosting] = React.useState(false);

  async function post(e: React.FormEvent) {
    e.preventDefault();
    setPosting(true);
    setError("");
    const fd = new FormData();
    fd.append("courseId", courseId);
    fd.append("title", title);
    fd.append("content", content);
    fd.append("externalLink", externalLink);
    fd.append("pinned", String(pinned));
    if (image) fd.append("image", image);

    const res = await fetch("/api/announcements", { method: "POST", body: fd });
    const data = await res.json();
    setPosting(false);
    if (!res.ok) return setError(data.error || "Failed to post announcement");
    setItems([data.announcement, ...items]);
    setTitle("");
    setContent("");
    setExternalLink("");
    setPinned(false);
    setImage(null);
  }

  async function remove(id: number) {
    if (!confirm("Delete this announcement?")) return;
    await fetch(`/api/announcements?id=${id}`, { method: "DELETE" });
    setItems(items.filter((i) => i.id !== id));
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Announcements" subtitle="Share updates, images, and resource links with your courses" />

      <form onSubmit={post} className="card-elevated space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <select required value={courseId} onChange={(e) => setCourseId(e.target.value)} className="input-field">
            {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
          </select>
          <input required placeholder="Announcement title" value={title} onChange={(e) => setTitle(e.target.value)} className="input-field sm:col-span-2" />
        </div>
        <textarea required rows={3} placeholder="Write your announcement message..." value={content} onChange={(e) => setContent(e.target.value)} className="input-field" />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-600 cursor-pointer hover:border-[#f97316]">
            <ImageIcon className="h-4 w-4 text-[#f97316]" />
            <span>{image ? image.name : "Attach Image (JPG, PNG, GIF, WebP — max 5MB)"}</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setImage(e.target.files?.[0] || null)} />
          </label>
          <div className="relative">
            <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input type="url" placeholder="External Link (https://...)" value={externalLink} onChange={(e) => setExternalLink(e.target.value)} className="input-field pl-10" />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
            <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} className="h-4 w-4 accent-[#f97316]" />
            Pin this announcement
          </label>
          <button type="submit" disabled={posting} className="btn-brand inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-bold disabled:opacity-60">
            <Plus className="h-4 w-4" />
            {posting ? "Posting..." : "Post Announcement"}
          </button>
        </div>
        {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
      </form>

      {items.length === 0 ? (
        <EmptyState title="No announcements yet" description="Post your first course update above." />
      ) : (
        <div className="space-y-4">
          {items.map((a) => (
            <div key={a.id} className="card-elevated overflow-hidden border-l-4 border-l-[#f97316] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge variant="orange">{a.course.code}</StatusBadge>
                    {a.pinned && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700">
                        <Pin className="h-3 w-3" /> Pinned
                      </span>
                    )}
                    <span className="text-xs text-slate-400">{formatDateTime(a.postedAt)}</span>
                  </div>
                  <h3 className="mt-2 text-lg font-extrabold text-[#01172a]">{a.title}</h3>
                </div>
                <button onClick={() => remove(a.id)} className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm text-slate-600">{a.content}</p>
              {a.imagePath && (
                <img src={a.imagePath} alt={a.title} className="mt-4 max-h-80 rounded-xl border border-slate-200 object-cover" />
              )}
              {a.externalLink && (
                <a
                  href={a.externalLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#ea580c] hover:underline"
                >
                  <Link2 className="h-4 w-4" />
                  {a.externalLink}
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
