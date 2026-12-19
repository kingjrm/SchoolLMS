import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { TeacherCoursesClient } from "./TeacherCoursesClient";

export const dynamic = "force-dynamic";

export default async function TeacherCoursesPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [courses, terms] = await Promise.all([
    prisma.course.findMany({
      where: { teacherId: session.id },
      include: {
        term: { select: { id: true, name: true } },
        _count: { select: { enrollments: { where: { status: "enrolled" } }, assignments: true, materials: true, quizzes: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.academicTerm.findMany({ orderBy: { startDate: "desc" } }),
  ]);

  return <TeacherCoursesClient initialCourses={courses} terms={terms.map((t) => ({ id: t.id, name: t.name }))} />;
}
