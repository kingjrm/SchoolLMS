import { prisma } from "./prisma";
import type { SessionUser, Role } from "./auth";

export async function logActivity(params: {
  user?: SessionUser | null;
  userId?: number | null;
  userName?: string;
  userEmail?: string;
  role?: Role;
  action: string;
  details?: string;
  ipAddress?: string;
}) {
  try {
    await prisma.activityLog.create({
      data: {
        userId: params.user?.id ?? params.userId ?? null,
        userName: params.user
          ? `${params.user.firstName} ${params.user.lastName}`.trim()
          : params.userName || "System",
        userEmail: params.user?.email ?? params.userEmail ?? "system@schoollms.com",
        role: params.user?.role ?? params.role ?? "admin",
        action: params.action,
        details: params.details ?? null,
        ipAddress: params.ipAddress ?? null,
      },
    });
  } catch (err) {
    console.warn("Activity log skipped:", err);
  }
}
