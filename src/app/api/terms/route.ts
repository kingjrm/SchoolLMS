import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { logActivity } from "@/lib/activity";

const schema = z.object({
  name: z.string().min(2).max(100),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  isActive: z.boolean().optional(),
});

export async function GET() {
  const terms = await prisma.academicTerm.findMany({
    include: { _count: { select: { courses: true } } },
    orderBy: { startDate: "desc" },
  });
  return NextResponse.json({ terms });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["admin"]);
  if ("error" in auth) return auth.error;
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid term" }, { status: 400 });
  }

  if (parsed.data.isActive) {
    await prisma.academicTerm.updateMany({ data: { isActive: false } });
  }

  const term = await prisma.academicTerm.create({
    data: {
      name: parsed.data.name.trim(),
      startDate: new Date(parsed.data.startDate),
      endDate: new Date(parsed.data.endDate),
      isActive: Boolean(parsed.data.isActive),
    },
    include: { _count: { select: { courses: true } } },
  });
  await logActivity({ user: auth.user, action: `Created academic term "${term.name}"` });
  return NextResponse.json({ term }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiAuth(["admin"]);
  if ("error" in auth) return auth.error;
  const body = await req.json();
  const id = Number(body.id);
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  if (body.isActive) {
    await prisma.academicTerm.updateMany({ data: { isActive: false } });
  }

  const term = await prisma.academicTerm.update({
    where: { id },
    data: {
      ...(body.name ? { name: String(body.name).trim() } : {}),
      ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
    },
    include: { _count: { select: { courses: true } } },
  });
  return NextResponse.json({ term });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireApiAuth(["admin"]);
  if ("error" in auth) return auth.error;
  const id = Number(req.nextUrl.searchParams.get("id"));
  const count = await prisma.course.count({ where: { termId: id } });
  if (count > 0) {
    return NextResponse.json({ error: "Cannot delete a term that has linked courses." }, { status: 409 });
  }
  await prisma.academicTerm.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
