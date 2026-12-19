import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";

const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  notes: z.string().optional().nullable(),
  dueDate: z.string().optional().nullable(),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
});

export async function GET(req: NextRequest) {
  const auth = await requireApiAuth(["student"]);
  if ("error" in auth) return auth.error;
  const { searchParams } = req.nextUrl;
  const priority = searchParams.get("priority");
  const status = searchParams.get("status");
  const search = (searchParams.get("search") || "").trim();

  const tasks = await prisma.studentTask.findMany({
    where: {
      studentId: auth.user.id,
      ...(priority && priority !== "all" ? { priority: priority as "low" | "medium" | "high" } : {}),
      ...(status === "completed" ? { isCompleted: true } : status === "pending" ? { isCompleted: false } : {}),
      ...(search ? { title: { contains: search, mode: "insensitive" } } : {}),
    },
    orderBy: [{ isCompleted: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ tasks });
}

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["student"]);
  if ("error" in auth) return auth.error;

  const body = await req.json();
  const parsed = createTaskSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid task" }, { status: 400 });
  }

  const task = await prisma.studentTask.create({
    data: {
      studentId: auth.user.id,
      title: parsed.data.title.trim(),
      notes: parsed.data.notes?.trim() || null,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
      priority: parsed.data.priority,
    },
  });
  return NextResponse.json({ task }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireApiAuth(["student"]);
  if ("error" in auth) return auth.error;
  const body = await req.json();
  const id = Number(body.id);
  const existing = await prisma.studentTask.findFirst({ where: { id, studentId: auth.user.id } });
  if (!existing) return NextResponse.json({ error: "Task not found" }, { status: 404 });

  const task = await prisma.studentTask.update({
    where: { id },
    data: {
      isCompleted: typeof body.isCompleted === "boolean" ? body.isCompleted : !existing.isCompleted,
      ...(body.title ? { title: String(body.title).trim() } : {}),
      ...(body.priority ? { priority: body.priority } : {}),
    },
  });
  return NextResponse.json({ task });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireApiAuth(["student"]);
  if ("error" in auth) return auth.error;
  const id = Number(req.nextUrl.searchParams.get("id"));
  const existing = await prisma.studentTask.findFirst({ where: { id, studentId: auth.user.id } });
  if (!existing) return NextResponse.json({ error: "Task not found" }, { status: 404 });
  await prisma.studentTask.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
