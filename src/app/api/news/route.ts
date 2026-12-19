import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { saveUploadedFile } from "@/lib/uploads";
import { logActivity } from "@/lib/activity";

export async function GET(req: NextRequest) {
  const scope = req.nextUrl.searchParams.get("scope") || "public";
  if (scope === "admin") {
    const auth = await requireApiAuth(["admin"]);
    if ("error" in auth) return auth.error;
    const news = await prisma.news.findMany({
      include: { poster: { select: { firstName: true, lastName: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ news });
  }
  const news = await prisma.news.findMany({
    where: { status: "published" },
    orderBy: { publishedAt: "desc" },
  });
  return NextResponse.json({ news });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["admin"]);
  if ("error" in auth) return auth.error;

  try {
    const contentType = req.headers.get("content-type") || "";
    let title = "";
    let summary = "";
    let content = "";
    let author = "";
    let status: "draft" | "published" | "archived" = "published";
    let imageUrl: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      title = String(form.get("title") || "").trim();
      summary = String(form.get("summary") || "").trim();
      content = String(form.get("content") || "").trim();
      author = String(form.get("author") || "").trim();
      const s = String(form.get("status") || "published");
      if (s === "draft" || s === "published" || s === "archived") status = s;
      const image = form.get("image");
      if (image instanceof File && image.size > 0) {
        imageUrl = await saveUploadedFile(image, "news", "image");
      }
    } else {
      const body = await req.json();
      title = String(body.title || "").trim();
      summary = String(body.summary || "").trim();
      content = String(body.content || "").trim();
      author = String(body.author || "").trim();
      if (["draft", "published", "archived"].includes(body.status)) status = body.status;
      imageUrl = body.imageUrl || null;
    }

    if (!title || !content) {
      return NextResponse.json({ error: "Title and content are required." }, { status: 400 });
    }

    const article = await prisma.news.create({
      data: {
        title,
        summary: summary || content.slice(0, 140),
        content,
        author: author || `${auth.user.firstName} ${auth.user.lastName}`,
        status,
        imageUrl,
        postedBy: auth.user.id,
      },
    });
    await logActivity({ user: auth.user, action: `Published news article "${title}"` });
    return NextResponse.json({ article }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save article" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiAuth(["admin"]);
  if ("error" in auth) return auth.error;
  const body = await req.json();
  const id = Number(body.id);
  const article = await prisma.news.update({
    where: { id },
    data: {
      ...(body.status ? { status: body.status } : {}),
      ...(body.title ? { title: String(body.title).trim() } : {}),
    },
  });
  return NextResponse.json({ article });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireApiAuth(["admin"]);
  if ("error" in auth) return auth.error;
  const id = Number(req.nextUrl.searchParams.get("id"));
  await prisma.news.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
