import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { StudentCoursesClient } from "./StudentCoursesClient";

export const dynamic = "force-dynamic";

export default async function StudentCoursesPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: session.id, status: "enrolled" },
    include: {
      course: {
        include: {
          teacher: { select: { id: true, firstName: true, lastName: true } },
          term: { select: { id: true, name: true } },
          _count: { select: { assignments: true, materials: true, announcements: true, quizzes: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return <StudentCoursesClient courses={enrollments.map((e) => e.course)} />;
}
