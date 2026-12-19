import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

const createSchema = z.object({
  courseId: z.coerce.number().int(),
  title: z.string().min(2).max(255),
  description: z.string().optional().nullable(),
  dueDate: z.string().min(1),
  maxScore: z.coerce.number().min(1).max(1000).default(100),
});

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;
  const { user } = auth;
  const courseId = req.nextUrl.searchParams.get("courseId");

  try {
    if (user.role === "teacher") {
      const assignments = await prisma.assignment.findMany({
        where: {
          course: { teacherId: user.id },
          ...(courseId && courseId !== "all" ? { courseId: Number(courseId) } : {}),
        },
        include: {
          course: { select: { id: true, code: true, title: true } },
          resources: true,
          submissions: {
            include: { student: { select: { id: true, firstName: true, lastName: true, email: true } } },
          },
          grades: true,
          comments: {
            include: { user: { select: { firstName: true, lastName: true, role: true } } },
            orderBy: { createdAt: "asc" },
          },
        },
        orderBy: { dueDate: "asc" },
      });
      return NextResponse.json({ assignments });
    }

    if (user.role === "student") {
      const enrolled = await prisma.enrollment.findMany({
        where: { studentId: user.id, status: "enrolled" },
        select: { courseId: true },
      });
      const courseIds = enrolled.map((e) => e.courseId);

      const assignments = await prisma.assignment.findMany({
        where: {
          courseId: {
            in: courseId && courseId !== "all" ? [Number(courseId)].filter((c) => courseIds.includes(c)) : courseIds,
          },
        },
        include: {
          course: { select: { id: true, code: true, title: true } },
          resources: true,
          submissions: { where: { studentId: user.id } },
          grades: { where: { studentId: user.id } },
          comments: {
            include: { user: { select: { firstName: true, lastName: true, role: true } } },
            orderBy: { createdAt: "asc" },
          },
        },
        orderBy: { dueDate: "asc" },
      });
      return NextResponse.json({ assignments });
    }

    const assignments = await prisma.assignment.findMany({
      include: {
        course: { select: { id: true, code: true, title: true } },
        _count: { select: { submissions: true, grades: true } },
      },
      orderBy: { dueDate: "desc" },
    });
    return NextResponse.json({ assignments });
  } catch (err) {
    console.error("GET /api/assignments error:", err);
    return NextResponse.json({ error: "Failed to load assignments" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["teacher", "admin"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input" }, { status: 400 });
    }

    const course = await prisma.course.findUnique({ where: { id: parsed.data.courseId } });
    if (!course) return NextResponse.json({ error: "Course not found" }, { status: 404 });
    if (user.role === "teacher" && course.teacherId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const assignment = await prisma.assignment.create({
      data: {
        courseId: course.id,
        title: parsed.data.title.trim(),
        description: parsed.data.description?.trim() || null,
        dueDate: new Date(parsed.data.dueDate),
        maxScore: parsed.data.maxScore,
        createdBy: user.id,
      },
      include: {
        course: { select: { id: true, code: true, title: true } },
        resources: true,
        submissions: true,
        grades: true,
      },
    });

    await logActivity({ user, action: `Created assignment "${assignment.title}" in ${course.code}` });
    return NextResponse.json({ assignment }, { status: 201 });
  } catch (err) {
    console.error("POST /api/assignments error:", err);
    return NextResponse.json({ error: "Failed to create assignment" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireApiAuth(["teacher", "admin"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  const existing = await prisma.assignment.findUnique({ where: { id }, include: { course: true } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (user.role === "teacher" && existing.course.teacherId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.assignment.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
