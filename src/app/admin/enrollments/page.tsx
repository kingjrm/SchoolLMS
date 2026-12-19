import { prisma } from "@/lib/prisma";
import { PageHeader, StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminEnrollmentsPage() {
  const enrollments = await prisma.enrollment.findMany({
    include: {
      student: { select: { firstName: true, lastName: true, email: true } },
      course: { include: { term: { select: { name: true } }, teacher: { select: { firstName: true, lastName: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Enrollments"
        subtitle={`${enrollments.length} total course enrollments across the platform`}
      />

      <div className="card-elevated overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b-2 border-[#f97316] bg-[#01172a] text-xs uppercase tracking-wider text-white">
            <tr>
              <th className="px-5 py-3.5">Student</th>
              <th className="px-5 py-3.5">Course</th>
              <th className="px-5 py-3.5">Instructor</th>
              <th className="px-5 py-3.5">Term</th>
              <th className="px-5 py-3.5">Enrolled</th>
              <th className="px-5 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {enrollments.map((e) => (
              <tr key={e.id} className="hover:bg-slate-50/80">
                <td className="px-5 py-3.5">
                  <p className="font-bold text-[#01172a]">
                    {e.student.firstName} {e.student.lastName}
                  </p>
                  <p className="text-xs text-slate-500">{e.student.email}</p>
                </td>
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-[#01172a]">{e.course.title}</p>
                  <p className="text-xs text-[#ea580c] font-bold">{e.course.code}</p>
                </td>
                <td className="px-5 py-3.5 text-slate-600">
                  {e.course.teacher.firstName} {e.course.teacher.lastName}
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-600">{e.course.term.name}</td>
                <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(e.enrollmentDate)}</td>
                <td className="px-5 py-3.5">
                  <StatusBadge
                    variant={e.status === "enrolled" ? "success" : e.status === "completed" ? "info" : "danger"}
                  >
                    {e.status}
                  </StatusBadge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
