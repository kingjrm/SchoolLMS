"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = ["#f97316", "#01172a", "#0ea5e9", "#10b981", "#f59e0b"];

export function EnrollmentBarChart({
  data,
}: {
  data: { name: string; count: number }[];
}) {
  if (!data.length) {
    return (
      <div className="flex h-60 items-center justify-center text-sm text-slate-400">
        No enrollment data yet
      </div>
    );
  }
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: "#64748b", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: "#64748b", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#01172a",
              border: "none",
              borderRadius: "12px",
              color: "#fff",
              fontSize: "12px",
            }}
            cursor={{ fill: "rgba(249,115,22,0.08)" }}
          />
          <Bar dataKey="count" name="Students" fill="#f97316" radius={[8, 8, 0, 0]} maxBarSize={52} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RoleDistributionChart({
  data,
}: {
  data: { name: string; value: number }[];
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  if (!total) {
    return (
      <div className="flex h-60 items-center justify-center text-sm text-slate-400">
        No user data yet
      </div>
    );
  }
  return (
    <div className="flex h-64 flex-col items-center justify-center gap-4 sm:flex-row">
      <div className="h-52 w-52">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={80}
              paddingAngle={4}
              dataKey="value"
            >
              {data.map((entry, idx) => (
                <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "#01172a",
                border: "none",
                borderRadius: "10px",
                color: "#fff",
                fontSize: "12px",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="space-y-2.5">
        {data.map((entry, idx) => (
          <div key={entry.name} className="flex items-center gap-2.5 text-sm">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: COLORS[idx % COLORS.length] }}
            />
            <span className="font-medium capitalize text-slate-600">{entry.name}</span>
            <span className="ml-auto font-extrabold text-[#01172a]">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
