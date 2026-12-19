import Link from "next/link";
import { Users, BookOpen, UserCheck, Calendar, Newspaper, Activity, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StatCard, StatusBadge, PageHeader } from "@/components/ui";
import { EnrollmentBarChart, RoleDistributionChart } from "@/components/DashboardCharts";
import { formatRelative } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [
    totalUsers,
    totalCourses,
    totalEnrollments,
    activeTerms,
    publishedNews,
    roleGroups,
    termEnrollments,
    logs,
    recentNews,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.course.count({ where: { status: "active" } }),
    prisma.enrollment.count({ where: { status: "enrolled" } }),
    prisma.academicTerm.count({ where: { isActive: true } }),
    prisma.news.count({ where: { status: "published" } }),
    prisma.user.groupBy({ by: ["role"], _count: { id: true } }),
    prisma.academicTerm.findMany({
      include: {
        courses: {
          include: { _count: { select: { enrollments: { where: { status: "enrolled" } } } } },
        },
      },
      orderBy: { startDate: "desc" },
      take: 6,
    }),
    prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.news.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  const roleData = roleGroups.map((r) => ({ name: r.role, value: r._count.id }));
  const enrollmentChartData = termEnrollments.map((t) => ({
    name: t.name,
    count: t.courses.reduce((s, c) => s + c._count.enrollments, 0),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Overview"
        subtitle="System-wide health, enrollment metrics, and recent campus activity"
        action={
          <Link
            href="/admin/reports"
            className="btn-brand inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
          >
            Full Reports
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total Users" value={totalUsers} icon={<Users className="h-5 w-5" />} accent="orange" />
        <StatCard label="Active Courses" value={totalCourses} icon={<BookOpen className="h-5 w-5" />} accent="navy" />
        <StatCard
          label="Enrollments"
          value={totalEnrollments}
          icon={<UserCheck className="h-5 w-5" />}
          accent="emerald"
        />
        <StatCard label="Active Terms" value={activeTerms} icon={<Calendar className="h-5 w-5" />} accent="blue" />
        <StatCard label="Published News" value={publishedNews} icon={<Newspaper className="h-5 w-5" />} accent="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card-elevated p-6 lg:col-span-7">
          <h3 className="mb-1 text-base font-extrabold text-[#01172a]">Enrollments by Term</h3>
          <p className="mb-4 text-xs text-slate-500">Active student seats across academic terms</p>
          <EnrollmentBarChart data={enrollmentChartData} />
        </div>

        <div className="card-elevated p-6 lg:col-span-5">
          <h3 className="mb-1 text-base font-extrabold text-[#01172a]">Users by Role</h3>
          <p className="mb-4 text-xs text-slate-500">Breakdown of admins, instructors, and students</p>
          <RoleDistributionChart data={roleData} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card-elevated overflow-hidden lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-[#01172a]">
              <Activity className="h-4 w-4 text-[#f97316]" />
              Recent Activity
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {logs.length === 0 ? (
              <p className="p-6 text-sm text-slate-400">No recent activity logged yet.</p>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="flex items-start justify-between gap-4 px-6 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-[#01172a]">{log.action}</p>
                    <p className="text-xs text-slate-500">
                      {log.userName} • <span className="uppercase">{log.role}</span>
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-slate-400">{formatRelative(log.createdAt)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card-elevated overflow-hidden lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h3 className="text-base font-extrabold text-[#01172a]">Recent News</h3>
            <Link href="/admin/news" className="text-xs font-bold text-[#ea580c] hover:underline">
              Manage
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentNews.map((n) => (
              <div key={n.id} className="flex items-center justify-between gap-3 px-6 py-3.5">
                <p className="truncate text-sm font-semibold text-[#01172a]">{n.title}</p>
                <StatusBadge variant={n.status === "published" ? "success" : "warning"}>
                  {n.status}
                </StatusBadge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
