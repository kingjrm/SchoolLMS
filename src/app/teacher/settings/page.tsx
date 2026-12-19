import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { ProfileSettingsClient } from "@/components/ProfileSettingsClient";

export const dynamic = "force-dynamic";

export default async function TeacherSettingsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const user = await prisma.user.findUniqueOrThrow({ where: { id: session.id } });
  return <ProfileSettingsClient initial={user} />;
}
