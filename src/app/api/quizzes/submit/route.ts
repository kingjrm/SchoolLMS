import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["student"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await req.json();
    const quizId = Number(body.quizId);
    const answersMap: Record<string, string | number> = body.answers || {};

    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: { questions: { include: { answers: true } } },
    });
    if (!quiz) return NextResponse.json({ error: "Quiz not found" }, { status: 404 });

    let earned = 0;
    const studentAnswerRows: {
      questionId: number;
      answerId: number | null;
      answerText: string | null;
      isCorrect: boolean;
    }[] = [];

    for (const q of quiz.questions) {
      const response = answersMap[String(q.id)];
      if (q.questionType === "short_answer") {
        const text = response ? String(response).trim() : "";
        studentAnswerRows.push({
          questionId: q.id,
          answerId: null,
          answerText: text || null,
          isCorrect: text.length > 0,
        });
        if (text.length > 0) earned += q.points;
      } else {
        const selectedId = Number(response);
        const match = q.answers.find((a) => a.id === selectedId);
        const isCorrect = Boolean(match?.isCorrect);
        if (isCorrect) earned += q.points;
        studentAnswerRows.push({
          questionId: q.id,
          answerId: match?.id ?? null,
          answerText: match?.answerText ?? null,
          isCorrect,
        });
      }
    }

    const submission = await prisma.$transaction(async (tx) => {
      const existing = await tx.quizSubmission.findUnique({
        where: { quizId_studentId: { quizId, studentId: user.id } },
      });
      if (existing) {
        await tx.quizStudentAnswer.deleteMany({ where: { submissionId: existing.id } });
        return tx.quizSubmission.update({
          where: { id: existing.id },
          data: {
            score: earned,
            status: "graded",
            submittedAt: new Date(),
            studentAnswers: { create: studentAnswerRows },
          },
          include: { studentAnswers: true },
        });
      }
      return tx.quizSubmission.create({
        data: {
          quizId,
          studentId: user.id,
          score: earned,
          status: "graded",
          studentAnswers: { create: studentAnswerRows },
        },
        include: { studentAnswers: true },
      });
    });

    await logActivity({ user, action: `Completed quiz "${quiz.title}" (${earned}/${quiz.maxScore})` });
    return NextResponse.json({ submission, score: earned, maxScore: quiz.maxScore });
  } catch (err) {
    console.error("POST /api/quizzes/submit error:", err);
    return NextResponse.json({ error: "Failed to submit quiz" }, { status: 500 });
  }
}
