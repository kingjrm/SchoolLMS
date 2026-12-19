import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { generateJoinCode } from "@/lib/utils";
import { logActivity } from "@/lib/activity";

const createCourseSchema = z.object({
  code: z.string().min(2).max(20),
  title: z.string().min(2).max(200),
  description: z.string().optional().nullable(),
  category: z.string().optional().nullable(),
  credits: z.coerce.number().int().min(1).max(12).default(3),
  maxStudents: z.coerce.number().int().min(1).max(500).default(35),
  termId: z.coerce.number().int().optional(),
  teacherId: z.coerce.number().int().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const scope = searchParams.get("scope") || "public";
    const search = (searchParams.get("search") || "").trim();
    const category = (searchParams.get("category") || "").trim();
    const termId = searchParams.get("termId");
    const teacherId = searchParams.get("teacherId");

    if (scope === "public") {
      const courses = await prisma.course.findMany({
        where: {
          status: "active",
          ...(search
            ? {
                OR: [
                  { title: { contains: search, mode: "insensitive" } },
                  { code: { contains: search, mode: "insensitive" } },
                  { description: { contains: search, mode: "insensitive" } },
                ],
              }
            : {}),
          ...(category && category !== "all" ? { category } : {}),
        },
        include: {
          teacher: { select: { id: true, firstName: true, lastName: true, department: true } },
          term: { select: { id: true, name: true, isActive: true } },
          _count: { select: { enrollments: { where: { status: "enrolled" } }, assignments: true } },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ courses });
    }

    const auth = await requireApiAuth();
    if ("error" in auth) return auth.error;
    const { user } = auth;

    if (scope === "teacher") {
      if (user.role !== "teacher" && user.role !== "admin") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const courses = await prisma.course.findMany({
        where: user.role === "admin" ? {} : { teacherId: user.id },
        include: {
          teacher: { select: { id: true, firstName: true, lastName: true } },
          term: true,
          _count: {
            select: {
              enrollments: { where: { status: "enrolled" } },
              assignments: true,
              materials: true,
              quizzes: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ courses });
    }

    if (scope === "student") {
      const enrollments = await prisma.enrollment.findMany({
        where: {
          studentId: user.id,
          status: "enrolled",
          course: {
            ...(search
              ? {
                  OR: [
                    { title: { contains: search, mode: "insensitive" } },
                    { code: { contains: search, mode: "insensitive" } },
                  ],
                }
              : {}),
            ...(termId && termId !== "all" ? { termId: Number(termId) } : {}),
            ...(teacherId && teacherId !== "all" ? { teacherId: Number(teacherId) } : {}),
          },
        },
        include: {
          course: {
            include: {
              teacher: { select: { id: true, firstName: true, lastName: true } },
              term: true,
              _count: { select: { assignments: true, materials: true, announcements: true, quizzes: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ courses: enrollments.map((e) => e.course) });
    }

    // admin scope
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const courses = await prisma.course.findMany({
      include: {
        teacher: { select: { id: true, firstName: true, lastName: true, email: true } },
        term: true,
        _count: {
          select: {
            enrollments: { where: { status: "enrolled" } },
            assignments: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ courses });
  } catch (err) {
    console.error("GET /api/courses error:", err);
    return NextResponse.json({ error: "Failed to load courses" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["admin", "teacher"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const body = await req.json();
    const parsed = createCourseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid course data" }, { status: 400 });
    }

    let termId = parsed.data.termId;
    if (!termId) {
      const activeTerm = await prisma.academicTerm.findFirst({ where: { isActive: true } });
      const fallbackTerm = activeTerm || (await prisma.academicTerm.findFirst({ orderBy: { startDate: "desc" } }));
      if (!fallbackTerm) {
        return NextResponse.json({ error: "Please create an academic term first." }, { status: 400 });
      }
      termId = fallbackTerm.id;
    }

    const teacherId = user.role === "admin" && parsed.data.teacherId ? parsed.data.teacherId : user.id;
    const joinCode = generateJoinCode(6);

    const course = await prisma.course.create({
      data: {
        code: parsed.data.code.trim().toUpperCase(),
        title: parsed.data.title.trim(),
        description: parsed.data.description?.trim() || null,
        category: parsed.data.category?.trim() || "General",
        credits: parsed.data.credits,
        maxStudents: parsed.data.maxStudents,
        termId,
        teacherId,
        joinCode,
        status: "active",
      },
      include: {
        teacher: { select: { id: true, firstName: true, lastName: true } },
        term: true,
        _count: { select: { enrollments: true, assignments: true } },
      },
    });

    await logActivity({
      user,
      action: `Created course ${course.code} — ${course.title}`,
    });

    return NextResponse.json({ course }, { status: 201 });
  } catch (err: unknown) {
    if ((err as { code?: string })?.code === "P2002") {
      return NextResponse.json({ error: "Course code already exists." }, { status: 409 });
    }
    console.error("POST /api/courses error:", err);
    return NextResponse.json({ error: "Failed to create course" }, { status: 500 });
  }
}
