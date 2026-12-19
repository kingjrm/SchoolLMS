import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, FileText, Award, Clock, CheckCircle2, Zap, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { StatCard, PageHeader, StatusBadge } from "@/components/ui";
import { formatDate, formatDuration } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function StudentDashboard() {
  const session = await getSession();
  if (!session) redirect("/login");

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [enrollments, grades, tasks, timeLogs] = await Promise.all([
    prisma.enrollment.findMany({
      where: { studentId: session.id, status: "enrolled" },
      include: {
        course: {
          include: {
            assignments: {
              include: { submissions: { where: { studentId: session.id } } },
              orderBy: { dueDate: "asc" },
            },
          },
        },
      },
    }),
    prisma.grade.findMany({ where: { studentId: session.id } }),
    prisma.studentTask.findMany({
      where: { studentId: session.id, isCompleted: false },
      orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
      take: 5,
    }),
    prisma.studentTimeLog.findMany({
      where: { studentId: session.id, sessionStart: { gte: startOfDay } },
    }),
  ]);

  const allAssignments = enrollments.flatMap((e) =>
    e.course.assignments.map((a) => ({ ...a, courseCode: e.course.code, courseTitle: e.course.title }))
  );
  const pendingAssignments = allAssignments.filter(
    (a) => a.dueDate >= new Date() && a.submissions.length === 0
  );
  const upcoming = pendingAssignments.slice(0, 4);
  const progressPercent =
    allAssignments.length > 0 ? Math.round((grades.length / allAssignments.length) * 100) : 0;
  const averageGrade =
    grades.length > 0
      ? `${(grades.reduce((s, g) => s + (g.score ?? 0), 0) / grades.length).toFixed(1)}%`
      : "N/A";
  const todaySeconds = timeLogs.reduce((s, l) => s + (l.durationSeconds ?? 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Hello, ${session.firstName}!`}
        subtitle="Track your coursework, upcoming deadlines, and personal study tasks"
        action={
          <Link
            href="/student/assignments"
            className="btn-brand inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
          >
            View Assignments
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Course Progress"
          value={`${progressPercent}%`}
          hint={`${grades.length} of ${allAssignments.length} assignments graded`}
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="orange"
        />
        <StatCard
          label="Enrolled Courses"
          value={enrollments.length}
          hint="Click + anytime to join a new class"
          icon={<BookOpen className="h-5 w-5" />}
          accent="navy"
        />
        <StatCard
          label="Pending Assignments"
          value={pendingAssignments.length}
          hint="Upcoming unsubmitted coursework"
          icon={<FileText className="h-5 w-5" />}
          accent="rose"
        />
        <StatCard
          label="Average Grade"
          value={averageGrade}
          hint="Across graded submissions"
          icon={<Award className="h-5 w-5" />}
          accent="blue"
        />
        <StatCard
          label="Study Time Today"
          value={formatDuration(todaySeconds)}
          hint="Tracked learning duration"
          icon={<Clock className="h-5 w-5" />}
          accent="amber"
        />
        <StatCard
          label="Open Tasks"
          value={tasks.length}
          hint="Personal planner items"
          icon={<Zap className="h-5 w-5" />}
          accent="emerald"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card-elevated overflow-hidden lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h3 className="text-base font-extrabold text-[#01172a]">Upcoming Assignments</h3>
            <Link href="/student/assignments" className="text-xs font-bold text-[#ea580c] hover:underline">
              See all
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {upcoming.length === 0 ? (
              <p className="p-6 text-sm text-slate-400">You&apos;re all caught up! No pending deadlines.</p>
            ) : (
              upcoming.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-4 px-6 py-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <StatusBadge variant="orange">{a.courseCode}</StatusBadge>
                      <p className="font-bold text-[#01172a]">{a.title}</p>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">Due {formatDate(a.dueDate, "MMM d, yyyy • h:mm a")}</p>
                  </div>
                  <Link
                    href="/student/assignments"
                    className="shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-[#f97316] hover:text-[#ea580c]"
                  >
                    Open
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card-elevated overflow-hidden lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h3 className="text-base font-extrabold text-[#01172a]">Personal Tasks</h3>
            <Link href="/student/tasks" className="text-xs font-bold text-[#ea580c] hover:underline">
              Manage
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {tasks.length === 0 ? (
              <p className="p-6 text-sm text-slate-400">No open personal tasks.</p>
            ) : (
              tasks.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-3 px-6 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-[#01172a]">{t.title}</p>
                    {t.dueDate && <p className="text-xs text-slate-400">Due {formatDate(t.dueDate)}</p>}
                  </div>
                  <StatusBadge variant={t.priority === "high" ? "danger" : t.priority === "medium" ? "warning" : "info"}>
                    {t.priority}
                  </StatusBadge>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
