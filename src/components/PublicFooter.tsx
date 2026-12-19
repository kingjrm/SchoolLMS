import Link from "next/link";
import { GraduationCap, Mail, MapPin, Phone } from "lucide-react";

export function PublicFooter() {
  return (
    <footer className="border-t border-slate-200 bg-[#01172a] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
                <GraduationCap className="h-5 w-5 text-[#f97316]" />
              </div>
              <span className="text-lg font-extrabold tracking-tight text-white">
                School<span className="text-[#f97316]">SKILLS</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              Empowering education through modern technology. A unified learning management system built for
              students, teachers, and administrators.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Explore</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-slate-400 transition-colors hover:text-[#f97316]">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/courses" className="text-slate-400 transition-colors hover:text-[#f97316]">
                  Course Catalog
                </Link>
              </li>
              <li>
                <Link href="/instructors" className="text-slate-400 transition-colors hover:text-[#f97316]">
                  Instructors
                </Link>
              </li>
              <li>
                <Link href="/news" className="text-slate-400 transition-colors hover:text-[#f97316]">
                  Campus News
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Portals</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/login" className="text-slate-400 transition-colors hover:text-[#f97316]">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="text-slate-400 transition-colors hover:text-[#f97316]">
                  Create Account
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-slate-400 transition-colors hover:text-[#f97316]">
                  About School LMS
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-400 transition-colors hover:text-[#f97316]">
                  Support & Contact
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">Contact</h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#f97316]" />
                <span>123 Education St, Learning City</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#f97316]" />
                <span>info@schoollms.com</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#f97316]" />
                <span>+1 (555) 123-4567</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} SchoolSKILLS LMS. All rights reserved.</p>
          <p>Powered by Next.js, React 19, Prisma &amp; PostgreSQL</p>
        </div>
      </div>
    </footer>
  );
}
