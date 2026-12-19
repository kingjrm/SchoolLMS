import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Users,
  BarChart3,
  Smartphone,
  FileText,
  Sparkles,
  Megaphone,
  AlertTriangle,
  Newspaper,
  ShieldCheck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let newsItems: {
    id: number;
    title: string;
    summary: string | null;
    imageUrl: string | null;
    author: string | null;
    publishedAt: Date;
  }[] = [];
  let announcements: {
    id: number;
    title: string;
    content: string;
    priority: string;
    postedAt: Date;
  }[] = [];
  let stats = { courses: 4, teachers: 2, students: 3 };

  try {
    const [newsRes, annRes, courseCount, teacherCount, studentCount] = await Promise.all([
      prisma.news.findMany({
        where: { status: "published" },
        orderBy: { publishedAt: "desc" },
        take: 3,
      }),
      prisma.systemAnnouncement.findMany({
        where: { status: "active" },
        orderBy: [{ priority: "desc" }, { postedAt: "desc" }],
        take: 4,
      }),
      prisma.course.count({ where: { status: "active" } }),
      prisma.user.count({ where: { role: "teacher" } }),
      prisma.user.count({ where: { role: "student" } }),
    ]);
    newsItems = newsRes;
    announcements = annRes;
    stats = { courses: courseCount, teachers: teacherCount, students: studentCount };
  } catch {
    // Graceful fallback during first boot before DB seeding
  }

  const features = [
    {
      icon: FileText,
      title: "Assignment Management",
      desc: "Create, distribute, collect file submissions, and grade assignments with real-time feedback and comment threads.",
    },
    {
      icon: Users,
      title: "Multi-Role Portals",
      desc: "Dedicated, distraction-free workspaces for Admins, Teachers, and Students with instant invite-code enrollment.",
    },
    {
      icon: Calendar,
      title: "Academic Terms & Scheduling",
      desc: "Organize courses across semesters, track upcoming deadlines, and manage personal student task boards.",
    },
    {
      icon: BarChart3,
      title: "Performance Analytics",
      desc: "Interactive enrollment charts, grading progress, study time tracking, and export-ready term reports.",
    },
    {
      icon: Megaphone,
      title: "Rich Announcements",
      desc: "Keep cohorts informed with pinned announcements, attached visuals, and direct external resource links.",
    },
    {
      icon: Smartphone,
      title: "Responsive & Cloud Ready",
      desc: "Crafted with Next.js App Router, React 19, and Tailwind CSS — smooth on desktop, tablet, and mobile.",
    },
  ];

  const instructors = [
    {
      name: "Prof. John Smith",
      role: "Computer Science",
      img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop",
    },
    {
      name: "Dr. Mary Davis",
      role: "Mathematics",
      img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop",
    },
    {
      name: "Prof. Alex Rivera",
      role: "Web Engineering",
      img: "https://images.unsplash.com/photo-1556157382-97eda2d62296?w=400&h=400&fit=crop",
    },
    {
      name: "Dr. Elena Santos",
      role: "Natural Sciences",
      img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="mesh-hero relative overflow-hidden border-b border-slate-200/70">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-24 lg:px-8">
            <div className="lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-[#ea580c] shadow-xs">
                <Sparkles className="h-3.5 w-3.5" />
                Next-Generation Learning Management System
              </div>

              <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight text-[#01172a] sm:text-5xl lg:text-6xl">
                The Modern <span className="text-[#f97316]">Platform</span> For Connected Learning
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Bring courses, assignments, quizzes, grades, and campus announcements together in one fast,
                refined platform designed for students, educators, and administrators.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/register"
                  className="btn-brand inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold"
                >
                  Start Learning Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/courses"
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-[#01172a] shadow-2xs transition-colors hover:border-[#f97316] hover:text-[#ea580c]"
                >
                  <BookOpen className="h-4 w-4" />
                  Browse Courses
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                {[
                  { icon: CheckCircle2, title: "Learn Anywhere", sub: "Desktop & mobile ready" },
                  { icon: Clock, title: "Real-Time Tracking", sub: "Grades & analytics" },
                  { icon: ShieldCheck, title: "Role-Based Access", sub: "3 tailored portals" },
                ].map((badge) => (
                  <div
                    key={badge.title}
                    className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/90 px-3.5 py-3 shadow-2xs"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#f97316]">
                      <badge.icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#01172a]">{badge.title}</p>
                      <p className="truncate text-xs text-slate-500">{badge.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative mx-auto flex max-w-lg items-end justify-center pt-6 lg:pt-2">
                {/* Soft decorative gradient halo & ring */}
                <div className="pointer-events-none absolute inset-x-4 bottom-2 top-8 rounded-full bg-gradient-to-tr from-[#f97316]/20 via-amber-200/30 to-orange-100/60 blur-2xl" />
                <div className="pointer-events-none absolute bottom-0 h-[82%] w-[82%] rounded-full border border-orange-200/70 bg-gradient-to-b from-orange-50/80 via-white/70 to-orange-100/50 shadow-inner" />

                {/* Main student cutout */}
                <img
                  src="/images/StudentsBSU.png"
                  alt="Students collaborating on SchoolSKILLS LMS"
                  className="relative z-10 h-auto w-full max-w-[460px] object-contain drop-shadow-[0_20px_32px_rgba(1,23,42,0.14)]"
                />

                {/* Top-left floating campus badge */}
                <div className="absolute left-0 top-4 z-20 flex items-center gap-2.5 rounded-2xl border border-white/90 bg-white/95 px-3.5 py-2.5 shadow-lg shadow-slate-900/8 backdrop-blur-md sm:left-2">
                  <img
                    src="/images/redspartan.png"
                    alt="BatStateU Emblem"
                    className="h-8 w-8 object-contain"
                  />
                  <div className="leading-tight">
                    <p className="text-xs font-extrabold text-[#01172a]">BatStateU Campus</p>
                    <p className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-600">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Platform Online
                    </p>
                  </div>
                </div>

                {/* Bottom-left floating courses stat */}
                <div className="absolute -bottom-3 left-2 z-20 flex items-center gap-3 rounded-2xl border border-white/90 bg-white/95 px-4 py-3 shadow-xl shadow-slate-900/10 backdrop-blur-md sm:left-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#f97316]">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div className="leading-tight">
                    <p className="text-lg font-extrabold text-[#01172a]">{stats.courses}</p>
                    <p className="text-[11px] font-semibold text-slate-500">Active Courses</p>
                  </div>
                </div>

                {/* Bottom-right floating learners & faculty stat */}
                <div className="absolute bottom-6 right-0 z-20 flex items-center gap-3 rounded-2xl border border-white/90 bg-white/95 px-4 py-3 shadow-xl shadow-slate-900/10 backdrop-blur-md sm:right-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#01172a] text-[#f97316]">
                    <Users className="h-5 w-5" />
                  </div>
                  <div className="leading-tight">
                    <p className="text-lg font-extrabold text-[#01172a]">{stats.students}</p>
                    <p className="text-[11px] font-semibold text-slate-500">
                      Learners • {stats.teachers} Faculty
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Highlights strip */}
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-6 text-center text-xs font-bold uppercase tracking-widest text-slate-400 sm:grid-cols-3 lg:grid-cols-6 sm:px-6 lg:px-8">
            <span>Course Hub</span>
            <span>Smart Grading</span>
            <span>Quiz Engine</span>
            <span>Live Analytics</span>
            <span>Task Planner</span>
            <span>Cloud Ready</span>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#f97316]">
              Everything You Need
            </span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#01172a] sm:text-4xl">
              Built for Effortless Academic Workflows
            </h2>
            <p className="mt-3 text-slate-600">
              Every portal shares a unified, high-contrast Navy &amp; Amber design system focused on clarity
              and speed.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="card-elevated card-elevated-hover p-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-50 to-orange-100 text-[#ea580c]">
                  <f.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-[#01172a]">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* About & Instructors */}
        <section className="border-y border-slate-200 bg-white py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#f97316]">
                Dedicated Faculty
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#01172a] sm:text-4xl">
                Qualified &amp; Equipped Instructors Ready to Guide You
              </h2>
              <p className="mt-4 leading-relaxed text-slate-600">
                Our instructors deliver structured modules, timely feedback, and interactive quizzes so every
                student stays engaged and confident throughout each academic term.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/instructors"
                  className="btn-brand inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold"
                >
                  Meet Instructors
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-[#01172a] hover:bg-slate-50"
                >
                  About School LMS
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {instructors.map((inst) => (
                <div
                  key={inst.name}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-2xs"
                >
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={inst.img}
                      alt={inst.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3.5">
                    <p className="text-sm font-bold text-[#01172a]">{inst.name}</p>
                    <p className="text-xs font-medium text-[#ea580c]">{inst.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* News */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#f97316]">
                Campus Updates
              </span>
              <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#01172a]">
                Latest News
              </h2>
            </div>
            <Link
              href="/news"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#ea580c] hover:underline"
            >
              View All Articles
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {newsItems.length === 0 ? (
            <div className="card-elevated p-12 text-center text-sm text-slate-500">
              <Newspaper className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              No news articles published yet.
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {newsItems.map((article) => (
                <article key={article.id} className="card-elevated card-elevated-hover overflow-hidden">
                  <div className="h-44 w-full overflow-hidden bg-gradient-to-br from-[#01172a] to-[#1e293b]">
                    {article.imageUrl ? (
                      <img
                        src={article.imageUrl}
                        alt={article.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Newspaper className="h-10 w-10 text-[#f97316]/60" />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-500">
                      <Calendar className="h-3.5 w-3.5 text-[#f97316]" />
                      <span>{formatDate(article.publishedAt)}</span>
                      {article.author && <span>• {article.author}</span>}
                    </div>
                    <h3 className="text-base font-bold text-[#01172a] line-clamp-2">{article.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 line-clamp-3">{article.summary}</p>
                    <Link
                      href={`/news?id=${article.id}`}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#ea580c] hover:underline"
                    >
                      Read More
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* System Announcements */}
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#f97316]">
              Notice Board
            </span>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#01172a]">
              Announcements
            </h2>
          </div>

          <div className="grid gap-4">
            {announcements.length === 0 ? (
              <div className="card-elevated p-10 text-center text-sm text-slate-500">
                No active system announcements.
              </div>
            ) : (
              announcements.map((item) => (
                <div
                  key={item.id}
                  className="card-elevated flex flex-col gap-4 p-5 sm:flex-row sm:items-start"
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      item.priority === "high"
                        ? "bg-rose-50 text-rose-600"
                        : item.priority === "medium"
                        ? "bg-amber-50 text-amber-600"
                        : "bg-sky-50 text-sky-600"
                    }`}
                  >
                    {item.priority === "high" ? (
                      <AlertTriangle className="h-5 w-5" />
                    ) : (
                      <Megaphone className="h-5 w-5" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-[#01172a]">{item.title}</h3>
                      <StatusBadge
                        variant={
                          item.priority === "high"
                            ? "danger"
                            : item.priority === "medium"
                            ? "warning"
                            : "info"
                        }
                      >
                        {item.priority}
                      </StatusBadge>
                    </div>
                    <p className="mt-1 text-xs font-medium text-slate-400">
                      Posted {formatDate(item.postedAt, "MMMM d, yyyy • h:mm a")}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-[#01172a] px-6 py-14 text-center text-white shadow-xl sm:px-12">
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#f97316]/25 blur-3xl" />
            <div className="absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-amber-400/15 blur-3xl" />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Ready to elevate your learning experience?
              </h2>
              <p className="mt-3 text-slate-300">
                Sign in with your demo credentials or register a new student or instructor account in seconds.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link
                  href="/register"
                  className="btn-brand inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 text-sm font-bold"
                >
                  Create Free Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="rounded-2xl border border-white/20 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
                >
                  Portal Sign In
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
