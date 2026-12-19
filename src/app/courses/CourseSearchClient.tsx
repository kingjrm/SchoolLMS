"use client";

import React from "react";
import Link from "next/link";
import { Search, Users, BookOpen, ArrowRight } from "lucide-react";
import { StatusBadge, EmptyState } from "@/components/ui";

interface CourseItem {
  id: number;
  code: string;
  title: string;
  description: string | null;
  category: string | null;
  credits: number | null;
  teacher: { firstName: string; lastName: string };
  term: { name: string };
  _count: { enrollments: number; assignments: number };
}

export function CourseSearchClient({ initialCourses }: { initialCourses: CourseItem[] }) {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("all");

  const categories = React.useMemo(
    () => Array.from(new Set(initialCourses.map((c) => c.category || "General"))),
    [initialCourses]
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialCourses.filter((c) => {
      const matchQ =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        (c.description || "").toLowerCase().includes(q);
      const matchCat = category === "all" || (c.category || "General") === category;
      return matchQ && matchCat;
    });
  }, [initialCourses, query, category]);

  return (
    <div className="space-y-6">
      <div className="card-elevated flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses by title, code, or topic..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="input-field sm:w-52"
        >
          <option value="all">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-7 w-7" />}
          title="No courses match your search"
          description="Try clearing your search query or switching categories."
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <div key={course.id} className="card-elevated card-elevated-hover flex flex-col overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-[#01172a] via-[#1e293b] to-[#f97316]" />
              <div className="flex flex-1 flex-col p-6">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <StatusBadge variant="orange">{course.code}</StatusBadge>
                  <span className="text-xs font-semibold text-slate-500">{course.term.name}</span>
                </div>
                <h3 className="text-lg font-extrabold text-[#01172a]">{course.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-3">
                  {course.description || "Structured coursework, assignments, and assessments."}
                </p>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">
                    {course.teacher.firstName} {course.teacher.lastName}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-[#f97316]" />
                    {course._count.enrollments} enrolled
                  </span>
                </div>
                <Link
                  href="/register"
                  className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-bold text-[#01172a] transition-colors hover:bg-[#f97316] hover:text-white"
                >
                  Enroll via Portal
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
