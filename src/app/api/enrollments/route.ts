import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

export async function GET() {
  const auth = await requireApiAuth(["admin"]);
  if ("error" in auth) return auth.error;

  const enrollments = await prisma.enrollment.findMany({
    include: {
      course: { include: { term: true, teacher: { select: { firstName: true, lastName: true } } } },
      student: { select: { id: true, firstName: true, lastName: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ enrollments });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["admin", "teacher"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await req.json();
    const courseId = Number(body.courseId);
    const studentId = Number(body.studentId);
    if (!courseId || !studentId) {
      return NextResponse.json({ error: "Course and student are required" }, { status: 400 });
    }
    const enrollment = await prisma.enrollment.upsert({
      where: { courseId_studentId: { courseId, studentId } },
      update: { status: "enrolled" },
      create: { courseId, studentId, status: "enrolled" },
      include: { course: true, student: { select: { firstName: true, lastName: true, email: true } } },
    });
    await logActivity({ user: auth.user, action: `Enrolled student #${studentId} in course ${enrollment.course.code}` });
    return NextResponse.json({ enrollment }, { status: 201 });
  } catch (err) {
    console.error("POST /api/enrollments error:", err);
    return NextResponse.json({ error: "Failed to enroll student" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiAuth(["admin", "teacher"]);
  if ("error" in auth) return auth.error;

  const body = await req.json();
  const id = Number(body.id);
  const status = body.status;
  if (!id || !["enrolled", "dropped", "completed"].includes(status)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const enrollment = await prisma.enrollment.update({ where: { id }, data: { status } });
  return NextResponse.json({ enrollment });
}
