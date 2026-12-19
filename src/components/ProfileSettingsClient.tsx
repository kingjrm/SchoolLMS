"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Save, Upload, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { getInitials } from "@/lib/utils";

interface ProfileData {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  phone: string | null;
  bio: string | null;
  department: string | null;
  address: string | null;
  profilePicture: string | null;
}

export function ProfileSettingsClient({ initial }: { initial: ProfileData }) {
  const router = useRouter();
  const [form, setForm] = React.useState({
    firstName: initial.firstName,
    lastName: initial.lastName,
    phone: initial.phone || "",
    department: initial.department || "",
    address: initial.address || "",
    bio: initial.bio || "",
  });
  const [avatar, setAvatar] = React.useState<File | null>(null);
  const [preview, setPreview] = React.useState<string | null>(initial.profilePicture);
  const [saving, setSaving] = React.useState(false);
  const [msg, setMsg] = React.useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (avatar) fd.append("avatar", avatar);

    const res = await fetch("/api/profile", { method: "PATCH", body: fd });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setMsg({ type: "err", text: data.error || "Could not update profile." });
    } else {
      setPreview(data.user.profilePicture);
      setMsg({ type: "ok", text: "Profile updated successfully!" });
      router.refresh();
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Account Settings" subtitle="Update your profile information and avatar" />

      <form onSubmit={handleSave} className="card-elevated space-y-6 p-6 sm:p-8">
        <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          {preview ? (
            <img src={preview} alt="Avatar" className="h-20 w-20 rounded-2xl object-cover ring-4 ring-orange-100" />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[#01172a] text-2xl font-extrabold text-[#f97316]">
              {getInitials(form.firstName, form.lastName)}
            </div>
          )}
          <div>
            <p className="text-base font-extrabold text-[#01172a]">
              {form.firstName} {form.lastName}
            </p>
            <p className="text-xs text-slate-500">
              {initial.email} • <span className="uppercase font-bold text-[#f97316]">{initial.role}</span>
            </p>
            <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100">
              <Upload className="h-3.5 w-3.5 text-[#f97316]" />
              Change Photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setAvatar(file);
                    setPreview(URL.createObjectURL(file));
                  }
                }}
              />
            </label>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
              First Name
            </label>
            <input
              required
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Last Name
            </label>
            <input
              required
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Phone
            </label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
              placeholder="+63 9XX XXX XXXX"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Department / Program
            </label>
            <input
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="input-field"
              placeholder="BS Computer Science"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
            Address
          </label>
          <input
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="input-field"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
            Bio
          </label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="input-field resize-y"
          />
        </div>

        {msg && (
          <div
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${
              msg.type === "ok"
                ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            {msg.type === "ok" && <CheckCircle2 className="h-4 w-4" />}
            {msg.text}
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="btn-brand inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
