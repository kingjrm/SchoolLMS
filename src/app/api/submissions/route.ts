import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/auth";
import { saveUploadedFile } from "@/lib/uploads";
import { logActivity } from "@/lib/activity";

export async function POST(req: NextRequest) {
  const auth = await requireApiAuth(["student"]);
  if ("error" in auth) return auth.error;
  const { user } = auth;

  try {
    const contentType = req.headers.get("content-type") || "";
    let assignmentId = 0;
    let submissionText = "";
    let studentComment = "";
    let isCompleted = true;
    let submissionFile: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      assignmentId = Number(form.get("assignmentId"));
      submissionText = String(form.get("submissionText") || "").trim();
      studentComment = String(form.get("studentComment") || "").trim();
      isCompleted = form.get("isCompleted") !== "false";
      const file = form.get("file");
      if (file instanceof File && file.size > 0) {
        submissionFile = await saveUploadedFile(file, "submissions", "any");
      }
    } else {
      const body = await req.json();
      assignmentId = Number(body.assignmentId);
      submissionText = String(body.submissionText || "").trim();
      studentComment = String(body.studentComment || "").trim();
      isCompleted = body.isCompleted !== false;
    }

    if (!assignmentId) {
      return NextResponse.json({ error: "Assignment ID is required." }, { status: 400 });
    }

    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
      include: { course: true },
    });
    if (!assignment) {
      return NextResponse.json({ error: "Assignment not found." }, { status: 404 });
    }

    const isLate = new Date() > assignment.dueDate;

    const submission = await prisma.assignmentSubmission.upsert({
      where: { assignmentId_studentId: { assignmentId, studentId: user.id } },
      update: {
        submissionText: submissionText || undefined,
        studentComment: studentComment || undefined,
        ...(submissionFile ? { submissionFile } : {}),
        isCompleted,
        isLate,
        submittedAt: new Date(),
        status: "submitted",
      },
      create: {
        assignmentId,
        studentId: user.id,
        submissionText: submissionText || null,
        studentComment: studentComment || null,
        submissionFile,
        isCompleted,
        isLate,
        status: "submitted",
      },
    });

    await logActivity({
      user,
      action: `Submitted "${assignment.title}" (${assignment.course.code})`,
    });

    return NextResponse.json({ submission });
  } catch (err) {
    console.error("POST /api/submissions error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit assignment." },
      { status: 500 }
    );
  }
}
