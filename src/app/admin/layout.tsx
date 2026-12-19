import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { PortalShell, type NavItem } from "@/components/PortalShell";

const ADMIN_NAV: NavItem[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/admin/users", label: "Users", icon: "users" },
  { href: "/admin/courses", label: "Courses", icon: "courses" },
  { href: "/admin/enrollments", label: "Enrollments", icon: "enrollments" },
  { href: "/admin/reports", label: "Reports", icon: "reports" },
  { href: "/admin/news", label: "News & Notices", icon: "news" },
  { href: "/admin/terms", label: "Academic Terms", icon: "terms" },
];

const ADMIN_FOOTER: NavItem[] = [
  { href: "/admin/settings", label: "Settings", icon: "settings" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect(`/${user.role}/dashboard`);

  return (
    <PortalShell
      roleLabel="Admin Panel"
      portalHref="/admin/dashboard"
      navItems={ADMIN_NAV}
      footerItems={ADMIN_FOOTER}
      user={user}
    >
      {children}
    </PortalShell>
  );
}
