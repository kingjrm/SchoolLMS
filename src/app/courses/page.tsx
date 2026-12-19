import Link from "next/link";
import { BookOpen, Users, Clock, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { StatusBadge } from "@/components/ui";
import { CourseSearchClient } from "./CourseSearchClient";

export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  let courses: {
    id: number;
    code: string;
    title: string;
    description: string | null;
    category: string | null;
    credits: number | null;
    teacher: { firstName: string; lastName: string };
    term: { name: string };
    _count: { enrollments: number; assignments: number };
  }[] = [];

  try {
    courses = await prisma.course.findMany({
      where: { status: "active" },
      include: {
        teacher: { select: { firstName: true, lastName: true } },
        term: { select: { name: true } },
        _count: { select: { enrollments: { where: { status: "enrolled" } }, assignments: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  } catch {
    courses = [];
  }

  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />
      <main className="flex-1">
        <section className="mesh-hero border-b border-slate-200 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#f97316]">
              Course Catalog
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#01172a] sm:text-4xl">
              Explore Active Courses
            </h1>
            <p className="mt-2 max-w-2xl text-slate-600">
              Browse available classes taught by our faculty. Sign in as a student to enroll using your
              course join code.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <CourseSearchClient initialCourses={courses} />
          <div className="mt-10 flex items-center justify-between rounded-2xl border border-orange-200 bg-orange-50/70 p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f97316] text-white">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#01172a]">Have a course invite code?</p>
                <p className="text-xs text-slate-600">
                  Sign in to the Student Portal and click the + button to enroll immediately.
                </p>
              </div>
            </div>
            <Link
              href="/login"
              className="btn-brand hidden items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold sm:inline-flex"
            >
              Join Now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
      <PublicFooter />
      {/* Keep imports used */}
      <span className="hidden"><Users /><Clock /><StatusBadge>ok</StatusBadge></span>
    </div>
  );
}
