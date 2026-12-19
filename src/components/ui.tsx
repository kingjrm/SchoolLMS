import React from "react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = "orange",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ReactNode;
  accent?: "orange" | "navy" | "emerald" | "blue" | "rose" | "amber";
}) {
  const accentMap = {
    orange: { bar: "bg-[#f97316]", iconBg: "bg-orange-50 text-[#ea580c]" },
    navy: { bar: "bg-[#01172a]", iconBg: "bg-slate-100 text-[#01172a]" },
    emerald: { bar: "bg-emerald-500", iconBg: "bg-emerald-50 text-emerald-600" },
    blue: { bar: "bg-blue-500", iconBg: "bg-blue-50 text-blue-600" },
    rose: { bar: "bg-rose-500", iconBg: "bg-rose-50 text-rose-600" },
    amber: { bar: "bg-amber-500", iconBg: "bg-amber-50 text-amber-600" },
  }[accent];

  return (
    <div className="card-elevated card-elevated-hover relative overflow-hidden p-5">
      <div className={cn("absolute inset-x-0 top-0 h-1", accentMap.bar)} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
          <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#01172a] sm:text-3xl">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
        </div>
        {icon && (
          <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", accentMap.iconBg)}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}

export function StatusBadge({
  children,
  variant = "neutral",
}: {
  children: React.ReactNode;
  variant?: "orange" | "navy" | "success" | "warning" | "danger" | "info" | "neutral";
}) {
  const styles = {
    orange: "bg-[#fed7aa]/60 text-[#9a3412] border-[#fdba74]",
    navy: "bg-[#01172a] text-white border-[#01172a]",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warning: "bg-amber-50 text-amber-700 border-amber-200",
    danger: "bg-rose-50 text-rose-700 border-rose-200",
    info: "bg-sky-50 text-sky-700 border-sky-200",
    neutral: "bg-slate-100 text-slate-700 border-slate-200",
  }[variant];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide",
        styles
      )}
    >
      {children}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 px-6 py-14 text-center">
      {icon && (
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-xs">
          {icon}
        </div>
      )}
      <h3 className="text-base font-bold text-[#01172a]">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-xl font-extrabold tracking-tight text-[#01172a] sm:text-2xl">{title}</h2>
        {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {action && <div className="flex items-center gap-2">{action}</div>}
    </div>
  );
}
