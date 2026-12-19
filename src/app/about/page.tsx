import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { Award, ShieldCheck, Zap, Users } from "lucide-react";

export default function AboutPage() {
  const pillars = [
    {
      icon: Zap,
      title: "Modern Architecture",
      desc: "Rebuilt from PHP into Next.js App Router, React 19, Prisma ORM, and PostgreSQL for cloud-scale speed.",
    },
    {
      icon: Users,
      title: "Built for Every Role",
      desc: "Dedicated dashboards for Administrators, Teachers, and Students — each tailored to daily workflows.",
    },
    {
      icon: ShieldCheck,
      title: "Secure by Default",
      desc: "Signed HTTP-only session cookies, bcrypt password hashing, Zod input validation, and role-gated middleware.",
    },
    {
      icon: Award,
      title: "Student-First UX",
      desc: "Clean navigation, crisp visual hierarchy, instant search, invite-code enrollment, and progress tracking.",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />
      <main className="flex-1">
        <section className="mesh-hero border-b border-slate-200 py-16">
          <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#f97316]">
              About SchoolSKILLS LMS
            </span>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-[#01172a]">
              Making Quality Education Accessible &amp; Organized
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              SchoolSKILLS LMS brings coursework, collaboration, grading, announcements, and analytics into
              one streamlined digital campus ready for deployment on Render.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            {pillars.map((p) => (
              <div key={p.title} className="card-elevated p-7">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#ea580c]">
                  <p.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-extrabold text-[#01172a]">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
