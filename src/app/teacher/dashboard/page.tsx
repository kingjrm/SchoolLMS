import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, Users, FileText, Clock, ArrowRight, CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { StatCard, PageHeader, StatusBadge } from "@/components/ui";
import { EnrollmentBarChart } from "@/components/DashboardCharts";

export const dynamic = "force-dynamic";

export default async function TeacherDashboard() {
  const session = await getSession();
  if (!session) redirect("/login");

  const courses = await prisma.course.findMany({
    where: { teacherId: session.id, status: "active" },
    include: {
      enrollments: { where: { status: "enrolled" } },
      assignments: { include: { submissions: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const totalCourses = courses.length;
  const uniqueStudents = new Set(courses.flatMap((c) => c.enrollments.map((e) => e.studentId))).size;
  const upcomingAssignments = courses
    .flatMap((c) => c.assignments)
    .filter((a) => a.dueDate >= new Date()).length;
  const allSubmissions = courses.flatMap((c) => c.assignments.flatMap((a) => a.submissions));
  const pendingReview = allSubmissions.filter((s) => s.status === "submitted").length;
  const gradedCount = allSubmissions.filter((s) => s.status === "graded").length;

  const chartData = courses.map((c) => ({
    name: c.code,
    count: c.enrollments.length,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${session.firstName}!`}
        subtitle="Here is an overview of your classes, enrollments, and pending grading"
        action={
          <Link
            href="/teacher/assignments"
            className="btn-brand inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
          >
            Review Submissions
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active Courses" value={totalCourses} icon={<BookOpen className="h-5 w-5" />} accent="orange" />
        <StatCard label="Total Students" value={uniqueStudents} icon={<Users className="h-5 w-5" />} accent="navy" />
        <StatCard label="Upcoming Deadlines" value={upcomingAssignments} icon={<FileText className="h-5 w-5" />} accent="blue" />
        <StatCard label="Pending Review" value={pendingReview} icon={<Clock className="h-5 w-5" />} accent="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card-elevated p-6 lg:col-span-7">
          <h3 className="mb-1 text-base font-extrabold text-[#01172a]">Students per Course</h3>
          <p className="mb-4 text-xs text-slate-500">Current enrollment distribution across your courses</p>
          <EnrollmentBarChart data={chartData} />
        </div>

        <div className="card-elevated flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <h3 className="mb-1 text-base font-extrabold text-[#01172a]">Submission Progress</h3>
            <p className="mb-6 text-xs text-slate-500">Status of student assignment submissions</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-5 text-center">
              <p className="text-3xl font-extrabold text-[#ea580c]">{pendingReview}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-600">
                Pending Review
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-center">
              <p className="text-3xl font-extrabold text-emerald-600">{gradedCount}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-600">Graded</p>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-600">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <span>
              {allSubmissions.length > 0
                ? `${Math.round((gradedCount / allSubmissions.length) * 100)}% of submissions graded`
                : "No submissions received yet"}
            </span>
          </div>
        </div>
      </div>

      <div className="card-elevated p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-extrabold text-[#01172a]">Your Courses &amp; Invite Codes</h3>
          <Link href="/teacher/courses" className="text-xs font-bold text-[#ea580c] hover:underline">
            Manage Courses
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => (
            <div key={c.id} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
              <div className="flex items-center justify-between">
                <StatusBadge variant="orange">{c.code}</StatusBadge>
                <span className="font-mono text-xs font-bold text-[#01172a]">
                  Code: {c.joinCode || "—"}
                </span>
              </div>
              <p className="mt-2 font-bold text-[#01172a]">{c.title}</p>
              <p className="mt-1 text-xs text-slate-500">
                {c.enrollments.length} students • {c.assignments.length} assignments
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
