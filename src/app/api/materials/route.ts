import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { saveUploadedFile, removeUploadedFile } from "@/lib/uploads";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;
  const { user } = auth;
  const courseId = req.nextUrl.searchParams.get("courseId");

  const materials = await prisma.courseMaterial.findMany({
    where: {
      ...(user.role === "teacher" ? { course: { teacherId: user.id } } : {}),
      ...(user.role === "student"
        ? { course: { enrollments: { some: { studentId: user.id, status: "enrolled" } } } }
        : {}),
      ...(courseId && courseId !== "all" ? { courseId: Number(courseId) } : {}),
    },
    include: {
      course: { select: { id: true, code: true, title: true } },
      uploader: { select: { firstName: true, lastName: true } },
    },
    orderBy: { uploadDate: "desc" },
  });
  return NextResponse.json({ materials });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["teacher", "admin"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const form = await req.formData();
    const courseId = Number(form.get("courseId"));
    const title = String(form.get("title") || "").trim();
    const description = String(form.get("description") || "").trim();
    const file = form.get("file");

    if (!courseId || !title) {
      return NextResponse.json({ error: "Course and title are required." }, { status: 400 });
    }

    let filePath: string | null = null;
    let fileType = "link";
    if (file instanceof File && file.size > 0) {
      filePath = await saveUploadedFile(file, "materials", "any");
      fileType = file.name.split(".").pop()?.toLowerCase() || "file";
    }

    const material = await prisma.courseMaterial.create({
      data: {
        courseId,
        title,
        description: description || null,
        filePath,
        fileType,
        uploadedBy: user.id,
      },
      include: {
        course: { select: { id: true, code: true, title: true } },
        uploader: { select: { firstName: true, lastName: true } },
      },
    });

    return NextResponse.json({ material }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to upload material" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireApiAuth(["teacher", "admin"]);
  if ("error" in auth) return auth.error;
  const id = Number(req.nextUrl.searchParams.get("id"));
  const existing = await prisma.courseMaterial.findUnique({ where: { id }, include: { course: true } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (auth.user.role === "teacher" && existing.course.teacherId !== auth.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  await removeUploadedFile(existing.filePath);
  await prisma.courseMaterial.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
