import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { TeacherQuizzesClient } from "./TeacherQuizzesClient";

export const dynamic = "force-dynamic";

export default async function TeacherQuizzesPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [courses, quizzes] = await Promise.all([
    prisma.course.findMany({ where: { teacherId: session.id }, select: { id: true, code: true, title: true } }),
    prisma.quiz.findMany({
      where: { course: { teacherId: session.id } },
      include: {
        course: { select: { code: true, title: true } },
        _count: { select: { questions: true, submissions: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <TeacherQuizzesClient
      courses={courses}
      initial={quizzes.map((q) => ({ ...q, dueDate: q.dueDate ? q.dueDate.toISOString() : null }))}
    />
  );
}
