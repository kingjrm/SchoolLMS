import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

const quizQuestionSchema = z.object({
  questionText: z.string().min(1),
  questionType: z.enum(["multiple_choice", "true_false", "short_answer"]),
  points: z.coerce.number().min(0.5).default(1),
  options: z.array(z.object({ text: z.string().min(1), isCorrect: z.boolean() })).optional(),
});

const createQuizSchema = z.object({
  courseId: z.coerce.number().int(),
  title: z.string().min(2).max(255),
  description: z.string().optional().nullable(),
  dueDate: z.string().optional().nullable(),
  timeLimit: z.coerce.number().int().min(1).max(300).optional().nullable(),
  passScore: z.coerce.number().min(0).default(60),
  questions: z.array(quizQuestionSchema).min(1, "Add at least one question"),
});

export async function GET() {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;
  const { user } = auth;

  const quizzes = await prisma.quiz.findMany({
    where:
      user.role === "teacher"
        ? { course: { teacherId: user.id } }
        : user.role === "student"
        ? { course: { enrollments: { some: { studentId: user.id, status: "enrolled" } } } }
        : {},
    include: {
      course: { select: { id: true, code: true, title: true } },
      questions: {
        include: {
          answers: {
            select: {
              id: true,
              answerText: true,
              answerOrder: true,
              ...(user.role !== "student" ? { isCorrect: true } : {}),
            },
            orderBy: { answerOrder: "asc" },
          },
        },
        orderBy: { questionOrder: "asc" },
      },
      submissions: user.role === "student" ? { where: { studentId: user.id } } : true,
      _count: { select: { questions: true, submissions: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ quizzes });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["teacher", "admin"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await req.json();
    const parsed = createQuizSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid quiz" }, { status: 400 });
    }

    const totalPoints = parsed.data.questions.reduce((acc, q) => acc + q.points, 0);

    const quiz = await prisma.quiz.create({
      data: {
        courseId: parsed.data.courseId,
        title: parsed.data.title.trim(),
        description: parsed.data.description?.trim() || null,
        dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
        timeLimit: parsed.data.timeLimit || null,
        maxScore: totalPoints,
        passScore: Math.min(parsed.data.passScore, totalPoints),
        createdBy: user.id,
        questions: {
          create: parsed.data.questions.map((q, idx) => ({
            questionText: q.questionText.trim(),
            questionType: q.questionType,
            points: q.points,
            questionOrder: idx + 1,
            ...(q.options && q.options.length > 0
              ? {
                  answers: {
                    create: q.options.map((opt, optIdx) => ({
                      answerText: opt.text.trim(),
                      isCorrect: opt.isCorrect,
                      answerOrder: optIdx + 1,
                    })),
                  },
                }
              : {}),
          })),
        },
      },
      include: {
        course: { select: { id: true, code: true, title: true } },
        questions: { include: { answers: true } },
        _count: { select: { questions: true, submissions: true } },
      },
    });

    await logActivity({ user, action: `Created quiz "${quiz.title}" (${quiz.questions.length} questions)` });
    return NextResponse.json({ quiz }, { status: 201 });
  } catch (err) {
    console.error("POST /api/quizzes error:", err);
    return NextResponse.json({ error: "Failed to create quiz" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireApiAuth(["teacher", "admin"]);
  if ("error" in auth) return auth.error;
  const id = Number(req.nextUrl.searchParams.get("id"));
  const existing = await prisma.quiz.findUnique({ where: { id }, include: { course: true } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (auth.user.role === "teacher" && existing.course.teacherId !== auth.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await prisma.quiz.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
