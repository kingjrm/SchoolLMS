"use client";

import React from "react";
import { Search, RotateCcw, BookOpen, FileText, FolderOpen, Megaphone } from "lucide-react";
import { PageHeader, StatusBadge, EmptyState } from "@/components/ui";

interface CourseItem {
  id: number;
  code: string;
  title: string;
  description: string | null;
  credits: number | null;
  teacher: { id: number; firstName: string; lastName: string };
  term: { id: number; name: string };
  _count: { assignments: number; materials: number; announcements: number; quizzes: number };
}

export function StudentCoursesClient({ courses }: { courses: CourseItem[] }) {
  const [search, setSearch] = React.useState("");
  const [teacherId, setTeacherId] = React.useState("all");
  const [termId, setTermId] = React.useState("all");

  const teachers = React.useMemo(
    () =>
      Array.from(
        new Map(courses.map((c) => [c.teacher.id, c.teacher])).values()
      ),
    [courses]
  );

  const terms = React.useMemo(
    () => Array.from(new Map(courses.map((c) => [c.term.id, c.term])).values()),
    [courses]
  );

  const filtered = courses.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchQ = !q || c.title.toLowerCase().includes(q) || c.code.toLowerCase().includes(q);
    const matchT = teacherId === "all" || String(c.teacher.id) === teacherId;
    const matchTerm = termId === "all" || String(c.term.id) === termId;
    return matchQ && matchT && matchTerm;
  });

  function reset() {
    setSearch("");
    setTeacherId("all");
    setTermId("all");
  }

  return (
    <div className="space-y-6">
      <PageHeader title="My Courses" subtitle="Filter your enrolled courses by title, instructor, or academic term" />

      <div className="card-elevated grid gap-3 p-4 sm:grid-cols-12">
        <div className="relative sm:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by course title or code..."
            className="input-field pl-10"
          />
        </div>
        <select value={teacherId} onChange={(e) => setTeacherId(e.target.value)} className="input-field sm:col-span-3">
          <option value="all">All Instructors</option>
          {teachers.map((t) => (
            <option key={t.id} value={t.id}>{t.firstName} {t.lastName}</option>
          ))}
        </select>
        <select value={termId} onChange={(e) => setTermId(e.target.value)} className="input-field sm:col-span-2">
          <option value="all">All Terms</option>
          {terms.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
        <button
          onClick={reset}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 sm:col-span-2"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-7 w-7" />}
          title="No enrolled courses found"
          description="Try resetting your filters or click the orange + button to join a course with an invite code."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <div key={c.id} className="card-elevated card-elevated-hover overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-[#01172a] to-[#f97316]" />
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <StatusBadge variant="orange">{c.code}</StatusBadge>
                  <span className="text-xs font-medium text-slate-500">{c.term.name}</span>
                </div>
                <h3 className="mt-3 text-lg font-extrabold text-[#01172a]">{c.title}</h3>
                <p className="mt-1 text-xs font-semibold text-slate-500">
                  Instructor: {c.teacher.firstName} {c.teacher.lastName}
                </p>
                <p className="mt-2.5 text-sm text-slate-600 line-clamp-2">
                  {c.description || "Structured coursework and materials."}
                </p>
                <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-100 pt-3 text-xs font-semibold text-slate-600">
                  <span className="inline-flex items-center gap-1"><FileText className="h-3.5 w-3.5 text-[#f97316]" /> {c._count.assignments}</span>
                  <span className="inline-flex items-center gap-1"><FolderOpen className="h-3.5 w-3.5 text-[#f97316]" /> {c._count.materials}</span>
                  <span className="inline-flex items-center gap-1"><Megaphone className="h-3.5 w-3.5 text-[#f97316]" /> {c._count.announcements}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
