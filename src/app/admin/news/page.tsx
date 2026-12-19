import { prisma } from "@/lib/prisma";
import { AdminNewsClient } from "./AdminNewsClient";

export const dynamic = "force-dynamic";

export default async function AdminNewsPage() {
  const [news, announcements] = await Promise.all([
    prisma.news.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.systemAnnouncement.findMany({ orderBy: { postedAt: "desc" } }),
  ]);

  return (
    <AdminNewsClient
      initialNews={news.map((n) => ({ ...n, publishedAt: n.publishedAt.toISOString() }))}
      initialAnnouncements={announcements.map((a) => ({ ...a, postedAt: a.postedAt.toISOString() }))}
    />
  );
}
