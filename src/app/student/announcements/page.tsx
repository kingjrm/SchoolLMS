import { redirect } from "next/navigation";
import { Pin, Link2, Megaphone } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { PageHeader, StatusBadge, EmptyState } from "@/components/ui";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function StudentAnnouncementsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const enrolled = await prisma.enrollment.findMany({
    where: { studentId: session.id, status: "enrolled" },
    select: { courseId: true },
  });

  const announcements = await prisma.announcement.findMany({
    where: { courseId: { in: enrolled.map((e) => e.courseId) } },
    include: {
      course: { select: { code: true, title: true } },
      author: { select: { firstName: true, lastName: true } },
    },
    orderBy: [{ pinned: "desc" }, { postedAt: "desc" }],
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Course Announcements" subtitle="Latest updates, visuals, and resource links from your instructors" />
      {announcements.length === 0 ? (
        <EmptyState icon={<Megaphone className="h-7 w-7" />} title="No announcements yet" description="Announcements from your enrolled courses will appear here." />
      ) : (
        <div className="space-y-4">
          {announcements.map((a) => (
            <div key={a.id} className="card-elevated border-l-4 border-l-[#f97316] p-6">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge variant="orange">{a.course.code}</StatusBadge>
                {a.pinned && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                    <Pin className="h-3 w-3" /> Pinned
                  </span>
                )}
                <span className="text-xs text-slate-400">
                  {a.author.firstName} {a.author.lastName} • {formatDateTime(a.postedAt)}
                </span>
              </div>
              <h3 className="mt-2.5 text-lg font-extrabold text-[#01172a]">{a.title}</h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">{a.content}</p>
              {a.imagePath && (
                <img src={a.imagePath} alt={a.title} className="mt-4 max-h-96 rounded-xl border border-slate-200 object-cover" />
              )}
              {a.externalLink && (
                <a
                  href={a.externalLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#ea580c] hover:underline"
                >
                  <Link2 className="h-4 w-4" /> Open Resource Link
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
