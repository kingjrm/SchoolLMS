import { prisma } from "@/lib/prisma";
import { AdminTermsClient } from "./AdminTermsClient";

export const dynamic = "force-dynamic";

export default async function AdminTermsPage() {
  const terms = await prisma.academicTerm.findMany({
    include: { _count: { select: { courses: true } } },
    orderBy: { startDate: "desc" },
  });

  return (
    <AdminTermsClient
      initialTerms={terms.map((t) => ({
        ...t,
        startDate: t.startDate.toISOString(),
        endDate: t.endDate.toISOString(),
      }))}
    />
  );
}
