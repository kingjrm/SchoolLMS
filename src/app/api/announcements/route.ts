import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { saveUploadedFile, removeUploadedFile } from "@/lib/uploads";
import { isSafeHttpUrl } from "@/lib/utils";
import { logActivity } from "@/lib/activity";

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;
  const { user } = auth;
  const courseId = req.nextUrl.searchParams.get("courseId");

  if (user.role === "student") {
    const enrolled = await prisma.enrollment.findMany({
      where: { studentId: user.id, status: "enrolled" },
      select: { courseId: true },
    });
    const ids = enrolled.map((e) => e.courseId);
    const announcements = await prisma.announcement.findMany({
      where: {
        courseId: {
          in: courseId && courseId !== "all" ? [Number(courseId)].filter((c) => ids.includes(c)) : ids,
        },
      },
      include: {
        course: { select: { id: true, code: true, title: true } },
        author: { select: { firstName: true, lastName: true } },
      },
      orderBy: [{ pinned: "desc" }, { postedAt: "desc" }],
    });
    return NextResponse.json({ announcements });
  }

  const announcements = await prisma.announcement.findMany({
    where: {
      ...(user.role === "teacher" ? { course: { teacherId: user.id } } : {}),
      ...(courseId && courseId !== "all" ? { courseId: Number(courseId) } : {}),
    },
    include: {
      course: { select: { id: true, code: true, title: true } },
      author: { select: { firstName: true, lastName: true } },
    },
    orderBy: [{ pinned: "desc" }, { postedAt: "desc" }],
  });
  return NextResponse.json({ announcements });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["teacher", "admin"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const contentType = req.headers.get("content-type") || "";
    let courseId = 0;
    let title = "";
    let content = "";
    let pinned = false;
    let externalLink: string | null = null;
    let imagePath: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      courseId = Number(form.get("courseId"));
      title = String(form.get("title") || "").trim();
      content = String(form.get("content") || "").trim();
      pinned = form.get("pinned") === "true" || form.get("pinned") === "on";
      const linkRaw = String(form.get("externalLink") || "").trim();
      if (linkRaw) {
        if (!isSafeHttpUrl(linkRaw)) {
          return NextResponse.json({ error: "External link must start with http:// or https://" }, { status: 400 });
        }
        externalLink = linkRaw;
      }
      const image = form.get("image");
      if (image instanceof File && image.size > 0) {
        imagePath = await saveUploadedFile(image, "announcements", "image");
      }
    } else {
      const body = await req.json();
      courseId = Number(body.courseId);
      title = String(body.title || "").trim();
      content = String(body.content || "").trim();
      pinned = Boolean(body.pinned);
      if (body.externalLink) {
        if (!isSafeHttpUrl(body.externalLink)) {
          return NextResponse.json({ error: "External link must start with http:// or https://" }, { status: 400 });
        }
        externalLink = String(body.externalLink).trim();
      }
    }

    if (!courseId || !title || !content) {
      return NextResponse.json({ error: "Course, title, and content are required." }, { status: 400 });
    }

    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) return NextResponse.json({ error: "Course not found" }, { status: 404 });
    if (user.role === "teacher" && course.teacherId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const announcement = await prisma.announcement.create({
      data: {
        courseId,
        postedBy: user.id,
        title,
        content,
        pinned,
        externalLink,
        imagePath,
      },
      include: {
        course: { select: { id: true, code: true, title: true } },
        author: { select: { firstName: true, lastName: true } },
      },
    });

    await logActivity({ user, action: `Posted announcement "${title}" in ${course.code}` });
    return NextResponse.json({ announcement }, { status: 201 });
  } catch (err) {
    console.error("POST /api/announcements error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to post announcement." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireApiAuth(["teacher", "admin"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  const existing = await prisma.announcement.findUnique({ where: { id }, include: { course: true } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (user.role === "teacher" && existing.course.teacherId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await removeUploadedFile(existing.imagePath);
  await prisma.announcement.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
