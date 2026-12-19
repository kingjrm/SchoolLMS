import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { PortalShell, type NavItem } from "@/components/PortalShell";

const STUDENT_NAV: NavItem[] = [
  { href: "/student/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/student/courses", label: "My Courses", icon: "courses" },
  { href: "/student/assignments", label: "Assignments", icon: "assignments" },
  { href: "/student/quizzes", label: "Quizzes", icon: "quizzes" },
  { href: "/student/grades", label: "Grades", icon: "grades" },
  { href: "/student/announcements", label: "Announcements", icon: "announcements" },
  { href: "/student/tasks", label: "My Tasks", icon: "tasks" },
];

const STUDENT_FOOTER: NavItem[] = [
  { href: "/student/settings", label: "Settings", icon: "settings" },
  { href: "/student/help", label: "Help", icon: "help" },
];

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "student") redirect(`/${user.role}/dashboard`);

  return (
    <PortalShell
      roleLabel="Student Portal"
      portalHref="/student/dashboard"
      navItems={STUDENT_NAV}
      footerItems={STUDENT_FOOTER}
      user={user}
      showJoinButton
    >
      {children}
    </PortalShell>
  );
}
