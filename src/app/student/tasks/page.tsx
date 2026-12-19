import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { StudentTasksClient } from "./StudentTasksClient";

export const dynamic = "force-dynamic";

export default async function StudentTasksPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const tasks = await prisma.studentTask.findMany({
    where: { studentId: session.id },
    orderBy: [{ isCompleted: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
  });

  return (
    <StudentTasksClient
      initial={tasks.map((t) => ({
        ...t,
        dueDate: t.dueDate ? t.dueDate.toISOString() : null,
      }))}
    />
  );
}
