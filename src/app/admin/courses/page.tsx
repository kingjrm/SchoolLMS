import { prisma } from "@/lib/prisma";
import { AdminCoursesClient } from "./AdminCoursesClient";

export const dynamic = "force-dynamic";

export default async function AdminCoursesPage() {
  const [courses, teachers, terms] = await Promise.all([
    prisma.course.findMany({
      include: {
        teacher: { select: { id: true, firstName: true, lastName: true } },
        term: { select: { id: true, name: true } },
        _count: { select: { enrollments: { where: { status: "enrolled" } }, assignments: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { role: "teacher" },
      select: { id: true, firstName: true, lastName: true },
    }),
    prisma.academicTerm.findMany({ orderBy: { startDate: "desc" } }),
  ]);

  return (
    <AdminCoursesClient
      initialCourses={courses}
      teachers={teachers}
      terms={terms.map((t) => ({ id: t.id, name: t.name }))}
    />
  );
}
