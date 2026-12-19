import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { StudentAssignmentsClient } from "./StudentAssignmentsClient";

export const dynamic = "force-dynamic";

export default async function StudentAssignmentsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const enrolled = await prisma.enrollment.findMany({
    where: { studentId: session.id, status: "enrolled" },
    select: { courseId: true },
  });

  const assignments = await prisma.assignment.findMany({
    where: { courseId: { in: enrolled.map((e) => e.courseId) } },
    include: {
      course: { select: { code: true, title: true } },
      submissions: { where: { studentId: session.id } },
      grades: { where: { studentId: session.id } },
      comments: {
        include: { user: { select: { firstName: true, lastName: true, role: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
    orderBy: { dueDate: "asc" },
  });

  return (
    <StudentAssignmentsClient
      initial={assignments.map((a) => ({
        ...a,
        dueDate: a.dueDate.toISOString(),
        submissions: a.submissions.map((s) => ({ ...s, submittedAt: s.submittedAt.toISOString() })),
        comments: a.comments.map((c) => ({ ...c, createdAt: c.createdAt.toISOString() })),
      }))}
    />
  );
}
