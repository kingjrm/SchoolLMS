import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { TeacherAnnouncementsClient } from "./TeacherAnnouncementsClient";

export const dynamic = "force-dynamic";

export default async function TeacherAnnouncementsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const [courses, announcements] = await Promise.all([
    prisma.course.findMany({ where: { teacherId: session.id }, select: { id: true, code: true, title: true } }),
    prisma.announcement.findMany({
      where: { course: { teacherId: session.id } },
      include: { course: { select: { code: true, title: true } } },
      orderBy: [{ pinned: "desc" }, { postedAt: "desc" }],
    }),
  ]);

  return (
    <TeacherAnnouncementsClient
      courses={courses}
      initial={announcements.map((a) => ({ ...a, postedAt: a.postedAt.toISOString() }))}
    />
  );
}
