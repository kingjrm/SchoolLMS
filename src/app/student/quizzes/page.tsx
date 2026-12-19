import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { StudentQuizzesClient } from "./StudentQuizzesClient";

export const dynamic = "force-dynamic";

export default async function StudentQuizzesPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const quizzes = await prisma.quiz.findMany({
    where: { course: { enrollments: { some: { studentId: session.id, status: "enrolled" } } } },
    include: {
      course: { select: { code: true, title: true } },
      questions: {
        include: {
          answers: {
            select: { id: true, answerText: true, answerOrder: true },
            orderBy: { answerOrder: "asc" },
          },
        },
        orderBy: { questionOrder: "asc" },
      },
      submissions: { where: { studentId: session.id } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <StudentQuizzesClient
      initial={quizzes.map((q) => ({
        ...q,
        dueDate: q.dueDate ? q.dueDate.toISOString() : null,
      }))}
    />
  );
}
