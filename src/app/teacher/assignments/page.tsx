import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { TeacherAssignmentsClient } from "./TeacherAssignmentsClient";

export const dynamic = "force-dynamic";

export default async function TeacherAssignmentsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [courses, assignments] = await Promise.all([
    prisma.course.findMany({ where: { teacherId: session.id }, select: { id: true, code: true, title: true } }),
    prisma.assignment.findMany({
      where: { course: { teacherId: session.id } },
      include: {
        course: { select: { code: true, title: true } },
        submissions: {
          include: { student: { select: { id: true, firstName: true, lastName: true, email: true } } },
        },
        grades: true,
      },
      orderBy: { dueDate: "asc" },
    }),
  ]);

  return (
    <TeacherAssignmentsClient
      courses={courses}
      initial={assignments.map((a) => ({
        ...a,
        dueDate: a.dueDate.toISOString(),
        submissions: a.submissions.map((s) => ({ ...s, submittedAt: s.submittedAt.toISOString() })),
      }))}
    />
  );
}
