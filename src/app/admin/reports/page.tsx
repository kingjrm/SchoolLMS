import { prisma } from "@/lib/prisma";
import { PageHeader, StatusBadge } from "@/components/ui";
import { EnrollmentBarChart } from "@/components/DashboardCharts";

export const dynamic = "force-dynamic";

export default async function AdminReportsPage() {
  const [terms, courses] = await Promise.all([
    prisma.academicTerm.findMany({
      include: {
        courses: {
          include: {
            enrollments: { where: { status: "enrolled" } },
            assignments: { include: { grades: true } },
          },
        },
      },
      orderBy: { startDate: "desc" },
    }),
    prisma.course.findMany({
      include: {
        teacher: { select: { firstName: true, lastName: true } },
        _count: { select: { enrollments: { where: { status: "enrolled" } }, assignments: true } },
        assignments: { include: { grades: true } },
      },
      orderBy: { code: "asc" },
    }),
  ]);

  const termRows = terms.map((t) => {
    const allEnrollments = t.courses.flatMap((c) => c.enrollments);
    const uniqueStudents = new Set(allEnrollments.map((e) => e.studentId)).size;
    const grades = t.courses.flatMap((c) => c.assignments.flatMap((a) => a.grades.map((g) => g.score ?? 0)));
    const avg = grades.length ? (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(1) + "%" : "N/A";
    return {
      id: t.id,
      name: t.name,
      courseCount: t.courses.length,
      studentCount: uniqueStudents,
      enrollmentCount: allEnrollments.length,
      avg,
    };
  });

  const courseRows = courses.map((c) => {
    const grades = c.assignments.flatMap((a) => a.grades.map((g) => g.score ?? 0));
    const avg = grades.length ? (grades.reduce((a, b) => a + b, 0) / grades.length).toFixed(1) + "%" : "N/A";
    return {
      id: c.id,
      code: c.code,
      title: c.title,
      teacher: `${c.teacher.firstName} ${c.teacher.lastName}`,
      enrolled: c._count.enrollments,
      assignments: c._count.assignments,
      avg,
    };
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Reports & Analytics" subtitle="Term enrollment summaries and course performance" />

      <div className="card-elevated p-6">
        <h3 className="mb-1 text-base font-extrabold text-[#01172a]">Enrollment Volume by Term</h3>
        <p className="mb-4 text-xs text-slate-500">Visual comparison of total enrollments across terms</p>
        <EnrollmentBarChart data={termRows.map((r) => ({ name: r.name, count: r.enrollmentCount }))} />
      </div>

      <div className="card-elevated overflow-x-auto">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="text-base font-extrabold text-[#01172a]">Term Summary</h3>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="border-b-2 border-[#f97316] bg-[#01172a] text-xs uppercase tracking-wider text-white">
            <tr>
              <th className="px-5 py-3.5">Term</th>
              <th className="px-5 py-3.5">Courses</th>
              <th className="px-5 py-3.5">Unique Students</th>
              <th className="px-5 py-3.5">Total Enrollments</th>
              <th className="px-5 py-3.5">Avg Grade</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {termRows.map((r) => (
              <tr key={r.id}>
                <td className="px-5 py-3.5 font-bold text-[#01172a]">{r.name}</td>
                <td className="px-5 py-3.5">{r.courseCount}</td>
                <td className="px-5 py-3.5">{r.studentCount}</td>
                <td className="px-5 py-3.5"><StatusBadge variant="orange">{r.enrollmentCount}</StatusBadge></td>
                <td className="px-5 py-3.5 font-bold text-[#01172a]">{r.avg}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card-elevated overflow-x-auto">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="text-base font-extrabold text-[#01172a]">Course Performance Report</h3>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="border-b-2 border-[#f97316] bg-[#01172a] text-xs uppercase tracking-wider text-white">
            <tr>
              <th className="px-5 py-3.5">Course</th>
              <th className="px-5 py-3.5">Instructor</th>
              <th className="px-5 py-3.5">Students</th>
              <th className="px-5 py-3.5">Assignments</th>
              <th className="px-5 py-3.5">Avg Grade</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {courseRows.map((c) => (
              <tr key={c.id}>
                <td className="px-5 py-3.5">
                  <p className="font-bold text-[#01172a]">{c.title}</p>
                  <p className="text-xs text-[#ea580c]">{c.code}</p>
                </td>
                <td className="px-5 py-3.5 text-slate-600">{c.teacher}</td>
                <td className="px-5 py-3.5">{c.enrolled}</td>
                <td className="px-5 py-3.5">{c.assignments}</td>
                <td className="px-5 py-3.5 font-bold text-[#01172a]">{c.avg}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
