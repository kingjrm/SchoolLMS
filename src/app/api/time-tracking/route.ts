import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["student"]);
  if ("error" in auth) return auth.error;
  const body = await req.json();

  if (body.action === "end" && body.logId) {
    const log = await prisma.studentTimeLog.findFirst({
      where: { id: Number(body.logId), studentId: auth.user.id },
    });
    if (!log) return NextResponse.json({ ok: false });
    const now = new Date();
    const durationSeconds = Math.max(1, Math.round((now.getTime() - log.sessionStart.getTime()) / 1000));
    await prisma.studentTimeLog.update({
      where: { id: log.id },
      data: { sessionEnd: now, durationSeconds },
    });
    return NextResponse.json({ ok: true, durationSeconds });
  }

  const log = await prisma.studentTimeLog.create({
    data: {
      studentId: auth.user.id,
      courseId: body.courseId ? Number(body.courseId) : null,
      assignmentId: body.assignmentId ? Number(body.assignmentId) : null,
      pageType: body.pageType || "general",
      sessionStart: new Date(),
    },
  });
  return NextResponse.json({ logId: log.id });
}
