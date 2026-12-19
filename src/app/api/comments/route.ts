import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth();
  if ("error" in auth) return auth.error;
  const body = await req.json();
  const assignmentId = Number(body.assignmentId);
  const text = String(body.comment || "").trim();
  if (!assignmentId || !text) {
    return NextResponse.json({ error: "Comment text is required" }, { status: 400 });
  }

  const comment = await prisma.assignmentComment.create({
    data: {
      assignmentId,
      userId: auth.user.id,
      userType: auth.user.role,
      comment: text,
    },
    include: {
      user: { select: { firstName: true, lastName: true, role: true } },
    },
  });
  return NextResponse.json({ comment }, { status: 201 });
}
