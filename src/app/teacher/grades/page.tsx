import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PageHeader, StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TeacherGradesPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const grades = await prisma.grade.findMany({
    where: { assignment: { course: { teacherId: session.id } } },
    include: {
      student: { select: { firstName: true, lastName: true, email: true } },
      assignment: { include: { course: { select: { code: true } } } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Gradebook" subtitle="All graded assignment scores across your courses" />
      <div className="card-elevated overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b-2 border-[#f97316] bg-[#01172a] text-xs uppercase tracking-wider text-white">
            <tr>
              <th className="px-5 py-3.5">Student</th>
              <th className="px-5 py-3.5">Course</th>
              <th className="px-5 py-3.5">Assignment</th>
              <th className="px-5 py-3.5">Score</th>
              <th className="px-5 py-3.5">Feedback</th>
              <th className="px-5 py-3.5">Graded</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {grades.map((g) => (
              <tr key={g.id}>
                <td className="px-5 py-3.5 font-bold text-[#01172a]">{g.student.firstName} {g.student.lastName}</td>
                <td className="px-5 py-3.5"><StatusBadge variant="orange">{g.assignment.course.code}</StatusBadge></td>
                <td className="px-5 py-3.5">{g.assignment.title}</td>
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
