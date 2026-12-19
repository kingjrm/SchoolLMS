import { prisma } from "@/lib/prisma";
import { AdminUsersClient } from "./AdminUsersClient";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      username: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      status: true,
      department: true,
      createdAt: true,
      _count: {
        select: {
          coursesTaught: true,
          enrollments: { where: { status: "enrolled" } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return <AdminUsersClient initialUsers={users.map((u) => ({ ...u, createdAt: u.createdAt.toISOString() }))} />;
}
