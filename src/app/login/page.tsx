"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GraduationCap, ArrowRight, Eye, EyeOff, Lock, Mail, Sparkles } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPass, setShowPass] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
      } else {
        router.push(data.redirectTo || "/student/dashboard");
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(email: string) {
    setIdentifier(email);
    setPassword("password123");
    setError("");
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      {/* Left Brand Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#01172a] p-12 text-white lg:col-span-5 lg:flex">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#f97316]/25 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-amber-400/15 blur-3xl" />

        <Link href="/" className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#f97316] to-[#ea580c]">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="text-xl font-extrabold tracking-tight">
              School<span className="text-[#f97316]">SKILLS</span>
            </p>
            <p className="text-[11px] uppercase tracking-[0.16em] text-slate-400">Learning Management</p>
          </div>
        </Link>

        <div className="relative space-y-6">
          <img
            src="/images/redspartan.png"
            alt="School LMS"
            className="h-44 w-auto object-contain drop-shadow-[0_18px_28px_rgba(249,115,22,0.3)]"
          />
          <div>
            <h2 className="text-3xl font-extrabold leading-tight">
              Welcome back to your digital campus.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Access courses, assignments, interactive quizzes, announcements, and performance analytics
              across Admin, Teacher, and Student portals.
            </p>
          </div>
        </div>

        <p className="relative text-xs text-slate-400">
          &copy; {new Date().getFullYear()} SchoolSKILLS LMS • Built with Next.js &amp; PostgreSQL
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex items-center justify-center bg-[#f6f8fb] px-4 py-12 sm:px-6 lg:col-span-7">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#01172a]">
                <GraduationCap className="h-5 w-5 text-[#f97316]" />
              </div>
              <span className="text-lg font-extrabold text-[#01172a]">
                School<span className="text-[#f97316]">SKILLS</span>
              </span>
            </Link>
          </div>

          <div className="card-elevated p-7 sm:p-8">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#01172a]">Sign in</h1>
            <p className="mt-1 text-sm text-slate-500">Enter your credentials to open your portal.</p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Email or Username
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="you@schoollms.com"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-semibold text-[#ea580c] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    required
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="input-field pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-brand flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Quick Demo Credentials */}
            <div className="mt-6 rounded-2xl border border-orange-200/80 bg-orange-50/60 p-4">
              <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9a3412]">
                <Sparkles className="h-3.5 w-3.5" />
                Quick Demo Accounts (password123)
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: "Admin", email: "admin@schoollms.com" },
                  { label: "Teacher", email: "jsmith@schoollms.com" },
                  { label: "Student", email: "astudent@schoollms.com" },
                ].map((d) => (
                  <button
                    key={d.label}
                    type="button"
                    onClick={() => fillDemo(d.email)}
                    className="rounded-lg border border-orange-200 bg-white px-2.5 py-1.5 text-xs font-bold text-[#01172a] transition-colors hover:border-[#f97316] hover:text-[#ea580c]"
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-6 text-center text-sm text-slate-600">
              New to School LMS?{" "}
              <Link href="/register" className="font-bold text-[#ea580c] hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
