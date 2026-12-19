import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

const gradeSchema = z.object({
  assignmentId: z.coerce.number().int(),
  studentId: z.coerce.number().int(),
  score: z.coerce.number().min(0).max(1000),
  feedback: z.string().optional().nullable(),
});

export async function GET() {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;
  const { user } = auth;

  if (user.role === "student") {
    const grades = await prisma.grade.findMany({
      where: { studentId: user.id },
      include: {
        assignment: {
          include: { course: { select: { id: true, code: true, title: true } } },
        },
        grader: { select: { firstName: true, lastName: true } },
      },
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json({ grades });
  }

  const grades = await prisma.grade.findMany({
    where: user.role === "teacher" ? { assignment: { course: { teacherId: user.id } } } : {},
    include: {
      assignment: {
        include: { course: { select: { id: true, code: true, title: true } } },
      },
      student: { select: { id: true, firstName: true, lastName: true, email: true } },
    },
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json({ grades });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["teacher", "admin"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await req.json();
    const parsed = gradeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid grade" }, { status: 400 });
    }

    const { assignmentId, studentId, score, feedback } = parsed.data;
    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
      include: { course: true },
    });
    if (!assignment) return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
    if (user.role === "teacher" && assignment.course.teacherId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const grade = await prisma.grade.upsert({
      where: { assignmentId_studentId: { assignmentId, studentId } },
      update: {
        score,
        feedback: feedback?.trim() || null,
        gradedBy: user.id,
        gradedAt: new Date(),
      },
      create: {
        assignmentId,
        studentId,
        score,
        feedback: feedback?.trim() || null,
        gradedBy: user.id,
        gradedAt: new Date(),
      },
    });

    await prisma.assignmentSubmission.updateMany({
      where: { assignmentId, studentId },
      data: { status: "graded" },
    });

    await logActivity({
      user,
      action: `Graded "${assignment.title}" (${score}/${assignment.maxScore})`,
    });

    return NextResponse.json({ grade });
  } catch (err) {
    console.error("POST /api/grades error:", err);
    return NextResponse.json({ error: "Failed to save grade" }, { status: 500 });
  }
}
