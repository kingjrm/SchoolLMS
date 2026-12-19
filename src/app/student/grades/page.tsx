import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PageHeader, StatusBadge, StatCard } from "@/components/ui";
import { Award, CheckCircle2 } from "lucide-react";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function StudentGradesPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const grades = await prisma.grade.findMany({
    where: { studentId: session.id },
    include: {
      assignment: { include: { course: { select: { code: true, title: true } } } },
    },
    orderBy: { updatedAt: "desc" },
  });

  const avg = grades.length
    ? (grades.reduce((s, g) => s + ((g.score ?? 0) / g.assignment.maxScore) * 100, 0) / grades.length).toFixed(1) + "%"
    : "N/A";

  return (
    <div className="space-y-6">
      <PageHeader title="My Grades" subtitle="Review your scores and instructor feedback" />

      <div className="grid gap-4 sm:grid-cols-2 max-w-xl">
        <StatCard label="Overall Average" value={avg} icon={<Award className="h-5 w-5" />} accent="orange" />
        <StatCard label="Graded Items" value={grades.length} icon={<CheckCircle2 className="h-5 w-5" />} accent="emerald" />
      </div>

      <div className="card-elevated overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b-2 border-[#f97316] bg-[#01172a] text-xs uppercase tracking-wider text-white">
            <tr>
              <th className="px-5 py-3.5">Course</th>
              <th className="px-5 py-3.5">Assignment</th>
              <th className="px-5 py-3.5">Score</th>
              <th className="px-5 py-3.5">Feedback</th>
              <th className="px-5 py-3.5">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {grades.map((g) => (
              <tr key={g.id}>
                <td className="px-5 py-3.5"><StatusBadge variant="orange">{g.assignment.course.code}</StatusBadge></td>
                <td className="px-5 py-3.5 font-bold text-[#01172a]">{g.assignment.title}</td>
                <td className="px-5 py-3.5 font-extrabold text-[#ea580c]">{g.score} / {g.assignment.maxScore}</td>
                <td className="px-5 py-3.5 text-xs text-slate-600">{g.feedback || "—"}</td>
                <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(g.gradedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
