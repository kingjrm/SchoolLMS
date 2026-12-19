import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PageHeader, StatusBadge } from "@/components/ui";
import { getInitials } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TeacherStudentsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const enrollments = await prisma.enrollment.findMany({
    where: { course: { teacherId: session.id }, status: "enrolled" },
    include: {
      student: { select: { id: true, firstName: true, lastName: true, email: true, department: true } },
      course: { select: { code: true, title: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Enrolled Students" subtitle="Students currently enrolled across your active classes" />
      <div className="card-elevated overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b-2 border-[#f97316] bg-[#01172a] text-xs uppercase tracking-wider text-white">
            <tr>
              <th className="px-5 py-3.5">Student</th>
              <th className="px-5 py-3.5">Program</th>
              <th className="px-5 py-3.5">Course</th>
              <th className="px-5 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {enrollments.map((e) => (
              <tr key={e.id}>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-[#9a3412]">
                      {getInitials(e.student.firstName, e.student.lastName)}
                    </div>
                    <div>
                      <p className="font-bold text-[#01172a]">{e.student.firstName} {e.student.lastName}</p>
                      <p className="text-xs text-slate-500">{e.student.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-slate-600">{e.student.department || "—"}</td>
                <td className="px-5 py-3.5"><StatusBadge variant="orange">{e.course.code}</StatusBadge> <span className="ml-1 text-xs text-slate-600">{e.course.title}</span></td>
                <td className="px-5 py-3.5"><StatusBadge variant="success">{e.status}</StatusBadge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
