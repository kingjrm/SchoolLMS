"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  UserCheck,
  BarChart3,
  Newspaper,
  Calendar,
  Settings,
  LogOut,
  FileText,
  FolderOpen,
  HelpCircle,
  MessageSquare,
  CheckSquare,
  Award,
  Bell,
  Menu,
  X,
  Plus,
  GraduationCap,
  ChevronRight,
  KeyRound,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import { cn, getInitials } from "@/lib/utils";

type IconKey =
  | "dashboard"
  | "users"
  | "courses"
  | "enrollments"
  | "reports"
  | "news"
  | "terms"
  | "settings"
  | "assignments"
  | "materials"
  | "quizzes"
  | "grades"
  | "announcements"
  | "tasks"
  | "help"
  | "invite";

const ICONS: Record<IconKey, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  users: Users,
  courses: BookOpen,
  enrollments: UserCheck,
  reports: BarChart3,
  news: Newspaper,
  terms: Calendar,
  settings: Settings,
  assignments: FileText,
  materials: FolderOpen,
  quizzes: HelpCircle,
  grades: Award,
  announcements: MessageSquare,
  tasks: CheckSquare,
  help: Bell,
  invite: KeyRound,
};

export interface NavItem {
  href: string;
  label: string;
  icon: IconKey;
}

interface PortalShellProps {
  roleLabel: string;
  portalHref: string;
  navItems: NavItem[];
  footerItems: NavItem[];
  user: SessionUser;
  children: React.ReactNode;
  showJoinButton?: boolean;
}

export function PortalShell({
  roleLabel,
  portalHref,
  navItems,
  footerItems,
  user,
  children,
  showJoinButton = false,
}: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [joinOpen, setJoinOpen] = React.useState(false);
  const [joinCode, setJoinCode] = React.useState("");
  const [joinMsg, setJoinMsg] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [joining, setJoining] = React.useState(false);
  const [dateLabel, setDateLabel] = React.useState("");

  React.useEffect(() => {
    const update = () => {
      setDateLabel(
        new Intl.DateTimeFormat(undefined, {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        }).format(new Date())
      );
    };
    update();
    const timer = setInterval(update, 30000);
    return () => clearInterval(timer);
  }, []);

  const currentNav = [...navItems, ...footerItems].find(
    (item) => pathname === item.href || pathname.startsWith(item.href + "/")
  );

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function handleJoinCourse(e: React.FormEvent) {
    e.preventDefault();
    setJoining(true);
    setJoinMsg(null);
    try {
      const res = await fetch("/api/courses/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ joinCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setJoinMsg({ type: "err", text: data.error || "Could not join course" });
      } else {
        setJoinMsg({ type: "ok", text: `Joined ${data.course.code} — ${data.course.title}!` });
        setJoinCode("");
        router.refresh();
        setTimeout(() => {
          setJoinOpen(false);
          setJoinMsg(null);
        }, 1000);
      }
    } catch {
      setJoinMsg({ type: "err", text: "Network error. Please try again." });
    } finally {
      setJoining(false);
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#01172a] text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <Link href={portalHref} className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#f97316] to-[#ea580c] shadow-md shadow-orange-500/20">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-extrabold tracking-tight text-white">
              School<span className="text-[#f97316]">SKILLS</span>
            </p>
            <p className="text-[11px] font-medium text-slate-400">{roleLabel}</p>
          </div>
        </Link>
        <button
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
          Navigation
        </p>
        {navItems.map((item) => {
          const Icon = ICONS[item.icon];
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                active
                  ? "bg-gradient-to-r from-[#f97316] to-[#ea580c] text-white shadow-md shadow-orange-500/25"
                  : "text-slate-300 hover:bg-white/8 hover:text-white"
              )}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={cn(
                    "h-[18px] w-[18px] transition-colors",
                    active ? "text-white" : "text-slate-400 group-hover:text-[#f97316]"
                  )}
                />
                {item.label}
              </span>
              {active && <ChevronRight className="h-4 w-4 text-white/80" />}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 px-3 py-4">
        <div className="mb-3 space-y-1">
          {footerItems.map((item) => {
            const Icon = ICONS[item.icon];
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors",
                  active ? "bg-white/12 text-white" : "text-slate-400 hover:bg-white/8 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#f97316]"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f6f8fb]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r-2 border-[#f97316]/80 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 max-w-[82vw] border-r-2 border-[#f97316]">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="glass-nav sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-[#01172a] sm:text-lg">
                {currentNav?.label || roleLabel}
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">{dateLabel || "Welcome back"}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-orange-200 hover:text-[#ea580c] sm:inline-flex"
            >
              Public Site
            </Link>
            <div className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1 pl-3 pr-1.5 shadow-2xs">
              <div className="hidden text-right sm:block">
                <p className="text-xs font-bold leading-tight text-[#01172a]">
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#f97316]">
                  {user.role}
                </p>
              </div>
              {user.profilePicture ? (
                <img
                  src={user.profilePicture}
                  alt={user.firstName}
                  className="h-8 w-8 rounded-full object-cover ring-2 ring-orange-100"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#01172a] text-xs font-bold text-[#f97316]">
                  {getInitials(user.firstName, user.lastName)}
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      {/* Floating Join Course Button for Students */}
      {showJoinButton && (
        <>
          <button
            onClick={() => setJoinOpen(true)}
            title="Join a course with invite code"
            className="btn-brand fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full"
          >
            <Plus className="h-6 w-6" />
          </button>

          {joinOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs">
              <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-extrabold text-[#01172a]">Join a Course</h3>
                    <p className="text-xs text-slate-500">Enter the invite code shared by your instructor</p>
                  </div>
                  <button
                    onClick={() => setJoinOpen(false)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <form onSubmit={handleJoinCourse} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                      Course Invite Code
                    </label>
                    <input
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                      placeholder="e.g. CS101A or WEB201"
                      className="input-field text-center font-mono text-base font-bold tracking-[0.2em] uppercase"
                      required
                    />
                  </div>

                  {joinMsg && (
                    <div
                      className={cn(
                        "rounded-xl px-3.5 py-2.5 text-xs font-semibold",
                        joinMsg.type === "ok"
                          ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "border border-rose-200 bg-rose-50 text-rose-700"
                      )}
                    >
                      {joinMsg.text}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setJoinOpen(false)}
                      className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={joining}
                      className="btn-brand rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-60"
                    >
                      {joining ? "Joining..." : "Join Course"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
