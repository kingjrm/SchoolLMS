"use client";

import React from "react";
import { Plus, Search, Trash2, X } from "lucide-react";
import { PageHeader, StatusBadge } from "@/components/ui";
import { formatDate, getInitials } from "@/lib/utils";

interface UserRow {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "admin" | "teacher" | "student";
  status: "active" | "inactive";
  department: string | null;
  createdAt: string;
  _count: { coursesTaught: number; enrollments: number };
}

export function AdminUsersClient({ initialUsers }: { initialUsers: UserRow[] }) {
  const [users, setUsers] = React.useState(initialUsers);
  const [roleFilter, setRoleFilter] = React.useState("all");
  const [search, setSearch] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    password: "password123",
    role: "student" as "admin" | "teacher" | "student",
    department: "",
  });
  const [error, setError] = React.useState("");

  const filtered = users.filter((u) => {
    const okRole = roleFilter === "all" || u.role === roleFilter;
    const q = search.trim().toLowerCase();
    const okSearch =
      !q ||
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q);
    return okRole && okSearch;
  });

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || "Could not create user");
    setUsers([{ ...data.user, _count: { coursesTaught: 0, enrollments: 0 } }, ...users]);
    setOpen(false);
    setForm({
      firstName: "",
      lastName: "",
      username: "",
      email: "",
      password: "password123",
      role: "student",
      department: "",
    });
  }

  async function toggleStatus(u: UserRow) {
    const next = u.status === "active" ? "inactive" : "active";
    const res = await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id, status: next }),
    });
    if (res.ok) {
      setUsers(users.map((item) => (item.id === u.id ? { ...item, status: next } : item)));
    }
  }

  async function deleteUser(id: number) {
    if (!confirm("Delete this user permanently?")) return;
    const res = await fetch(`/api/users?id=${id}`, { method: "DELETE" });
    if (res.ok) setUsers(users.filter((u) => u.id !== id));
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        subtitle="Manage administrators, teachers, and students"
        action={
          <button
            onClick={() => setOpen(true)}
            className="btn-brand inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold"
          >
            <Plus className="h-4 w-4" />
            Add User
          </button>
        }
      />

      <div className="card-elevated flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or username..."
            className="input-field pl-10"
          />
        </div>
        <div className="flex gap-1.5 rounded-xl bg-slate-100 p-1">
          {["all", "admin", "teacher", "student"].map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition-all ${
                roleFilter === r ? "bg-[#01172a] text-white" : "text-slate-600 hover:text-[#01172a]"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="card-elevated overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b-2 border-[#f97316] bg-[#01172a] text-xs uppercase tracking-wider text-white">
            <tr>
              <th className="px-5 py-3.5 font-semibold">User</th>
              <th className="px-5 py-3.5 font-semibold">Role</th>
              <th className="px-5 py-3.5 font-semibold">Department</th>
              <th className="px-5 py-3.5 font-semibold">Activity</th>
              <th className="px-5 py-3.5 font-semibold">Status</th>
              <th className="px-5 py-3.5 font-semibold">Joined</th>
              <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50/80">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-[#9a3412]">
                      {getInitials(u.firstName, u.lastName)}
                    </div>
                    <div>
                      <p className="font-bold text-[#01172a]">
                        {u.firstName} {u.lastName}
                      </p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <StatusBadge variant={u.role === "admin" ? "navy" : u.role === "teacher" ? "orange" : "info"}>
                    {u.role}
                  </StatusBadge>
                </td>
                <td className="px-5 py-3.5 text-slate-600">{u.department || "—"}</td>
                <td className="px-5 py-3.5 text-xs text-slate-600">
                  {u.role === "teacher"
                    ? `${u._count.coursesTaught} courses`
                    : u.role === "student"
                    ? `${u._count.enrollments} enrolled`
                    : "System"}
                </td>
                <td className="px-5 py-3.5">
                  <button onClick={() => toggleStatus(u)} title="Click to toggle status">
                    <StatusBadge variant={u.status === "active" ? "success" : "danger"}>{u.status}</StatusBadge>
                  </button>
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(u.createdAt)}</td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    onClick={() => deleteUser(u.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete user"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#01172a]">Create New User</h3>
              <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={createUser} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="First name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="input-field" />
                <input required placeholder="Last name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="input-field" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="input-field" />
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as "admin" | "teacher" | "student" })} className="input-field">
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <input required type="email" placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" />
              <div className="grid grid-cols-2 gap-3">
                <input required type="password" placeholder="Temporary password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-field" />
                <input placeholder="Department (optional)" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="input-field" />
              </div>
              {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold">
                  Cancel
                </button>
                <button type="submit" className="btn-brand rounded-xl px-5 py-2 text-sm font-bold">
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
