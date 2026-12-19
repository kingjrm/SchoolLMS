import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { PortalShell, type NavItem } from "@/components/PortalShell";

const TEACHER_NAV: NavItem[] = [
  { href: "/teacher/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/teacher/courses", label: "My Courses", icon: "courses" },
  { href: "/teacher/students", label: "Students", icon: "users" },
  { href: "/teacher/assignments", label: "Assignments", icon: "assignments" },
  { href: "/teacher/materials", label: "Materials", icon: "materials" },
  { href: "/teacher/quizzes", label: "Quizzes", icon: "quizzes" },
  { href: "/teacher/grades", label: "Grades", icon: "grades" },
  { href: "/teacher/announcements", label: "Announcements", icon: "announcements" },
];

const TEACHER_FOOTER: NavItem[] = [
  { href: "/teacher/settings", label: "Settings", icon: "settings" },
];

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "teacher") redirect(`/${user.role}/dashboard`);

  return (
    <PortalShell
      roleLabel="Teacher Portal"
      portalHref="/teacher/dashboard"
      navItems={TEACHER_NAV}
      footerItems={TEACHER_FOOTER}
      user={user}
    >
      {children}
    </PortalShell>
  );
}
