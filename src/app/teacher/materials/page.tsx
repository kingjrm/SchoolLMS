import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { TeacherMaterialsClient } from "./TeacherMaterialsClient";

export const dynamic = "force-dynamic";

export default async function TeacherMaterialsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [courses, materials] = await Promise.all([
    prisma.course.findMany({ where: { teacherId: session.id }, select: { id: true, code: true, title: true } }),
    prisma.courseMaterial.findMany({
      where: { course: { teacherId: session.id } },
      include: { course: { select: { code: true, title: true } } },
      orderBy: { uploadDate: "desc" },
    }),
  ]);

  return (
    <TeacherMaterialsClient
      courses={courses}
      initial={materials.map((m) => ({ ...m, uploadDate: m.uploadDate.toISOString() }))}
    />
  );
}
