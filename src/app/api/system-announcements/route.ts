import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";

export async function GET() {
  const items = await prisma.systemAnnouncement.findMany({
    where: { status: "active" },
    orderBy: [{ priority: "desc" }, { postedAt: "desc" }],
  });
  return NextResponse.json({ announcements: items });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["admin"]);
  if ("error" in auth) return auth.error;
  const body = await req.json();
  const title = String(body.title || "").trim();
  const content = String(body.content || "").trim();
  if (!title || !content) {
    return NextResponse.json({ error: "Title and content are required." }, { status: 400 });
  }
  const announcement = await prisma.systemAnnouncement.create({
    data: {
      title,
      content,
      priority: ["normal", "medium", "high"].includes(body.priority) ? body.priority : "normal",
      targetAudience: ["all", "students", "teachers", "admins"].includes(body.targetAudience)
        ? body.targetAudience
        : "all",
      status: "active",
      postedBy: auth.user.id,
    },
  });
  return NextResponse.json({ announcement }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireApiAuth(["admin"]);
  if ("error" in auth) return auth.error;
  const id = Number(req.nextUrl.searchParams.get("id"));
  await prisma.systemAnnouncement.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
