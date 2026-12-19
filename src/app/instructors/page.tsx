import { prisma } from "@/lib/prisma";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { BookOpen, Mail, Building2 } from "lucide-react";
import { getInitials } from "@/lib/utils";
import { StatusBadge } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function InstructorsPage() {
  let teachers: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    department: string | null;
    bio: string | null;
    profilePicture: string | null;
    _count: { coursesTaught: number };
  }[] = [];

  try {
    teachers = await prisma.user.findMany({
      where: { role: "teacher", status: "active" },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        department: true,
        bio: true,
        profilePicture: true,
        _count: { select: { coursesTaught: true } },
      },
      orderBy: { firstName: "asc" },
    });
  } catch {
    teachers = [];
  }

  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />
      <main className="flex-1">
        <section className="mesh-hero border-b border-slate-200 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#f97316]">
              Faculty Directory
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#01172a] sm:text-4xl">
              Meet Our Instructors
            </h1>
            <p className="mt-2 max-w-2xl text-slate-600">
              Dedicated educators guiding learners across computing, mathematics, and applied sciences.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {teachers.map((t) => (
              <div key={t.id} className="card-elevated card-elevated-hover p-6">
                <div className="flex items-center gap-4">
                  {t.profilePicture ? (
                    <img
                      src={t.profilePicture}
                      alt={t.firstName}
                      className="h-16 w-16 rounded-2xl object-cover ring-2 ring-orange-100"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#01172a] text-xl font-extrabold text-[#f97316]">
                      {getInitials(t.firstName, t.lastName)}
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-extrabold text-[#01172a]">
                      {t.firstName} {t.lastName}
                    </h3>
                    <StatusBadge variant="orange">{t.department || "Faculty"}</StatusBadge>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  {t.bio || "Experienced educator committed to student success and hands-on learning."}
                </p>
                <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-3.5 w-3.5 text-[#f97316]" />
                    <span>{t.department || "General Academics"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-[#f97316]" />
                    <span>{t.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-3.5 w-3.5 text-[#f97316]" />
                    <span>{t._count.coursesTaught} active courses</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
