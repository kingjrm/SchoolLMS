"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { MailCheck } from "lucide-react";

function VerifyOtpForm() {
  const search = useSearchParams();
  const router = useRouter();
  const [email, setEmail] = React.useState(search.get("email") || "");
  const [code, setCode] = React.useState("");
  const [msg, setMsg] = React.useState("");
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/verify-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error || "Invalid code");
    setMsg("Verified! Redirecting to sign in...");
    setTimeout(() => router.push("/login"), 1200);
  }

  return (
    <div className="card-elevated w-full max-w-md p-7">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#f97316]">
        <MailCheck className="h-6 w-6" />
      </div>
      <h1 className="text-xl font-extrabold text-[#01172a]">Verify your email</h1>
      <p className="mt-1 text-sm text-slate-500">Enter the 6-digit code sent to your inbox.</p>
      <form onSubmit={submit} className="mt-5 space-y-4">
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          className="input-field"
        />
        <input
          required
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="000000"
          className="input-field text-center font-mono text-lg tracking-[0.3em]"
        />
        {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
        {msg && <p className="text-xs font-semibold text-emerald-600">{msg}</p>}
        <button type="submit" disabled={loading} className="btn-brand w-full rounded-xl py-2.5 text-sm font-bold">
          {loading ? "Verifying..." : "Verify Code"}
        </button>
      </form>
      <Link href="/login" className="mt-4 block text-center text-xs font-bold text-[#ea580c] hover:underline">
        Back to Sign In
      </Link>
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f8fb] px-4 py-12">
      <Suspense fallback={<div className="text-sm text-slate-500">Loading...</div>}>
        <VerifyOtpForm />
      </Suspense>
    </div>
  );
}
