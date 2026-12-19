import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

const joinSchema = z.object({
  joinCode: z.string().min(3, "Please enter a course join code").max(16),
});

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["student"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await req.json();
    const parsed = joinSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid join code" }, { status: 400 });
    }

    const code = parsed.data.joinCode.trim().toUpperCase();
    const course = await prisma.course.findFirst({
      where: {
        OR: [{ joinCode: code }, { code }],
        status: "active",
      },
      include: {
        _count: { select: { enrollments: { where: { status: "enrolled" } } } },
      },
    });

    if (!course) {
      return NextResponse.json({ error: "No active course found for that invite code." }, { status: 404 });
    }

    if (course.maxStudents && course._count.enrollments >= course.maxStudents) {
      return NextResponse.json({ error: "This course has reached its maximum capacity." }, { status: 409 });
    }

    const enrollment = await prisma.enrollment.upsert({
      where: { courseId_studentId: { courseId: course.id, studentId: user.id } },
      update: { status: "enrolled" },
      create: { courseId: course.id, studentId: user.id, status: "enrolled" },
      include: { course: true },
    });

    await logActivity({
      user,
      action: `Joined course ${course.code} using invite code`,
    });

    return NextResponse.json({ enrollment, course });
  } catch (err) {
    console.error("POST /api/courses/join error:", err);
    return NextResponse.json({ error: "Could not join course." }, { status: 500 });
  }
}
