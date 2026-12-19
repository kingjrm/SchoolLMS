import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { generateJoinCode } from "@/lib/utils";
import { logActivity } from "@/lib/activity";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAuth(["admin", "teacher"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;
  const { id } = await params;
  const courseId = Number(id);

  try {
    const existing = await prisma.course.findUnique({ where: { id: courseId } });
    if (!existing) return NextResponse.json({ error: "Course not found" }, { status: 404 });
    if (user.role === "teacher" && existing.teacherId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const course = await prisma.course.update({
      where: { id: courseId },
      data: {
        ...(body.title ? { title: String(body.title).trim() } : {}),
        ...(body.code ? { code: String(body.code).trim().toUpperCase() } : {}),
        ...(body.description !== undefined ? { description: body.description || null } : {}),
        ...(body.category !== undefined ? { category: body.category || "General" } : {}),
        ...(body.credits !== undefined ? { credits: Number(body.credits) } : {}),
        ...(body.maxStudents !== undefined ? { maxStudents: Number(body.maxStudents) } : {}),
        ...(body.status === "active" || body.status === "archived" ? { status: body.status } : {}),
        ...(body.regenerateCode ? { joinCode: generateJoinCode(6) } : {}),
      },
      include: {
        teacher: { select: { id: true, firstName: true, lastName: true } },
        term: true,
        _count: { select: { enrollments: { where: { status: "enrolled" } }, assignments: true } },
      },
    });

    await logActivity({ user, action: `Updated course ${course.code}` });
    return NextResponse.json({ course });
  } catch (err) {
    console.error("PATCH /api/courses/[id] error:", err);
    return NextResponse.json({ error: "Failed to update course" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAuth(["admin", "teacher"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;
  const { id } = await params;
  const courseId = Number(id);

  try {
    const existing = await prisma.course.findUnique({ where: { id: courseId } });
    if (!existing) return NextResponse.json({ error: "Course not found" }, { status: 404 });
    if (user.role === "teacher" && existing.teacherId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.course.delete({ where: { id: courseId } });
    await logActivity({ user, action: `Deleted course ${existing.code}` });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/courses/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete course" }, { status: 500 });
  }
}
