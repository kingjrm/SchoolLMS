"use client";

import React from "react";
import Link from "next/link";
import { GraduationCap, ArrowLeft, KeyRound } from "lucide-react";

export default function ForgotPasswordPage() {
  const [step, setStep] = React.useState<"request" | "reset" | "done">("request");
  const [email, setEmail] = React.useState("");
  const [code, setCode] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [msg, setMsg] = React.useState("");
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function requestCode(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error || "Request failed");
    setMsg(data.message);
    setStep("reset");
  }

  async function resetPassword(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code, newPassword }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error || "Reset failed");
    setStep("done");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f8fb] px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-6 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#01172a]">
            <GraduationCap className="h-5 w-5 text-[#f97316]" />
          </div>
          <span className="text-xl font-extrabold text-[#01172a]">
            School<span className="text-[#f97316]">SKILLS</span>
          </span>
        </Link>

        <div className="card-elevated p-7">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#f97316]">
            <KeyRound className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-extrabold text-[#01172a]">Reset your password</h1>

          {step === "request" && (
            <form onSubmit={requestCode} className="mt-4 space-y-4">
              <p className="text-sm text-slate-500">
                Enter your account email and we&apos;ll send a 6-digit verification code.
              </p>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@schoollms.com"
                className="input-field"
              />
              {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
              <button type="submit" disabled={loading} className="btn-brand w-full rounded-xl py-2.5 text-sm font-bold">
                {loading ? "Sending..." : "Send Reset Code"}
              </button>
            </form>
          )}

          {step === "reset" && (
            <form onSubmit={resetPassword} className="mt-4 space-y-4">
              <p className="rounded-xl bg-emerald-50 p-3 text-xs font-medium text-emerald-700">{msg}</p>
              <input
                required
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="6-digit OTP code"
                className="input-field text-center font-mono tracking-[0.25em]"
              />
              <input
                required
                type="password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 6 chars)"
                className="input-field"
              />
              {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
              <button type="submit" disabled={loading} className="btn-brand w-full rounded-xl py-2.5 text-sm font-bold">
                {loading ? "Updating..." : "Update Password"}
              </button>
            </form>
          )}

          {step === "done" && (
            <div className="mt-4 space-y-4">
              <p className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
                Password updated successfully! You can now sign in.
              </p>
              <Link href="/login" className="btn-brand block rounded-xl py-2.5 text-center text-sm font-bold">
                Go to Sign In
              </Link>
            </div>
          )}

          <Link
            href="/login"
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#01172a]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
