"use client";

import React from "react";
import { Plus, Trash2, Megaphone, Newspaper } from "lucide-react";
import { PageHeader, StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/utils";

interface NewsRow {
  id: number;
  title: string;
  summary: string | null;
  author: string | null;
  status: string;
  publishedAt: string;
}

interface SysAnnRow {
  id: number;
  title: string;
  content: string;
  priority: string;
  targetAudience: string;
  postedAt: string;
}

export function AdminNewsClient({
  initialNews,
  initialAnnouncements,
}: {
  initialNews: NewsRow[];
  initialAnnouncements: SysAnnRow[];
}) {
  const [news, setNews] = React.useState(initialNews);
  const [anns, setAnns] = React.useState(initialAnnouncements);
  const [nForm, setNForm] = React.useState({ title: "", summary: "", content: "", status: "published" });
  const [nImage, setNImage] = React.useState<File | null>(null);
  const [aForm, setAForm] = React.useState({
    title: "",
    content: "",
    priority: "normal",
    targetAudience: "all",
  });

  async function publishNews(e: React.FormEvent) {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(nForm).forEach(([k, v]) => fd.append(k, v));
    if (nImage) fd.append("image", nImage);
    const res = await fetch("/api/news", { method: "POST", body: fd });
    const data = await res.json();
    if (res.ok) {
      setNews([data.article, ...news]);
      setNForm({ title: "", summary: "", content: "", status: "published" });
      setNImage(null);
    }
  }

  async function deleteNews(id: number) {
    await fetch(`/api/news?id=${id}`, { method: "DELETE" });
    setNews(news.filter((n) => n.id !== id));
  }

  async function postAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/system-announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(aForm),
    });
    const data = await res.json();
    if (res.ok) {
      setAnns([data.announcement, ...anns]);
      setAForm({ title: "", content: "", priority: "normal", targetAudience: "all" });
    }
  }

  async function deleteAnnouncement(id: number) {
    await fetch(`/api/system-announcements?id=${id}`, { method: "DELETE" });
    setAnns(anns.filter((a) => a.id !== id));
  }

  return (
    <div className="space-y-6">
      <PageHeader title="News & System Announcements" subtitle="Manage public campus stories and system-wide alerts" />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Publish News */}
        <form onSubmit={publishNews} className="card-elevated space-y-3.5 p-6">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-[#01172a]">
            <Newspaper className="h-4 w-4 text-[#f97316]" />
            Publish News Article
          </h3>
          <input required placeholder="Headline" value={nForm.title} onChange={(e) => setNForm({ ...nForm, title: e.target.value })} className="input-field" />
          <input placeholder="Short summary" value={nForm.summary} onChange={(e) => setNForm({ ...nForm, summary: e.target.value })} className="input-field" />
          <textarea required rows={3} placeholder="Full article content..." value={nForm.content} onChange={(e) => setNForm({ ...nForm, content: e.target.value })} className="input-field" />
          <div className="flex flex-wrap items-center gap-3">
            <select value={nForm.status} onChange={(e) => setNForm({ ...nForm, status: e.target.value })} className="input-field w-40">
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
            <input type="file" accept="image/*" onChange={(e) => setNImage(e.target.files?.[0] || null)} className="text-xs text-slate-600" />
          </div>
          <button type="submit" className="btn-brand inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-sm font-bold">
            <Plus className="h-4 w-4" /> Publish Article
          </button>
        </form>

        {/* System Announcement */}
        <form onSubmit={postAnnouncement} className="card-elevated space-y-3.5 p-6">
          <h3 className="flex items-center gap-2 text-base font-extrabold text-[#01172a]">
            <Megaphone className="h-4 w-4 text-[#f97316]" />
            Post System Announcement
          </h3>
          <input required placeholder="Announcement title" value={aForm.title} onChange={(e) => setAForm({ ...aForm, title: e.target.value })} className="input-field" />
          <textarea required rows={3} placeholder="Message to users..." value={aForm.content} onChange={(e) => setAForm({ ...aForm, content: e.target.value })} className="input-field" />
          <div className="grid grid-cols-2 gap-3">
            <select value={aForm.priority} onChange={(e) => setAForm({ ...aForm, priority: e.target.value })} className="input-field">
              <option value="normal">Normal Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
            <select value={aForm.targetAudience} onChange={(e) => setAForm({ ...aForm, targetAudience: e.target.value })} className="input-field">
              <option value="all">Everyone</option>
              <option value="students">Students</option>
              <option value="teachers">Teachers</option>
              <option value="admins">Admins</option>
            </select>
          </div>
          <button type="submit" className="btn-brand inline-flex items-center gap-1.5 rounded-xl px-5 py-2 text-sm font-bold">
            <Plus className="h-4 w-4" /> Post Notice
          </button>
        </form>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-elevated divide-y divide-slate-100">
          <div className="px-6 py-4"><h3 className="font-extrabold text-[#01172a]">All News ({news.length})</h3></div>
          {news.map((n) => (
            <div key={n.id} className="flex items-start justify-between gap-3 px-6 py-4">
              <div>
                <p className="font-bold text-[#01172a]">{n.title}</p>
                <p className="mt-0.5 text-xs text-slate-500">{formatDate(n.publishedAt)}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge variant={n.status === "published" ? "success" : "warning"}>{n.status}</StatusBadge>
                <button onClick={() => deleteNews(n.id)} className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>

        <div className="card-elevated divide-y divide-slate-100">
          <div className="px-6 py-4"><h3 className="font-extrabold text-[#01172a]">System Announcements ({anns.length})</h3></div>
          {anns.map((a) => (
            <div key={a.id} className="flex items-start justify-between gap-3 px-6 py-4">
              <div>
                <p className="font-bold text-[#01172a]">{a.title}</p>
                <p className="mt-1 text-xs text-slate-600 line-clamp-2">{a.content}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge variant={a.priority === "high" ? "danger" : a.priority === "medium" ? "warning" : "info"}>{a.priority}</StatusBadge>
                <button onClick={() => deleteAnnouncement(a.id)} className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
