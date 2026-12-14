"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const COLORS: Record<string, string> = {
  pending: "#d4a017",
  accepted: "#2e9d6a",
  approved: "#2e9d6a",
  rejected: "#d1493f",
  cancelled: "#8a8178",
  inactive: "#8a8178",
};

/** Simple bar chart for any { label: count } record (orders by status, perfumes by status, users by role) */
export function OrdersChart({ data }: { data: Record<string, number> }) {
  const rows = Object.entries(data).map(([key, value]) => ({ key, name: key[0].toUpperCase() + key.slice(1), value }));
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
          <XAxis dataKey="name" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip
            cursor={{ fill: "var(--muted)" }}
            contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--foreground)" }}
          />
          <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={56}>
            {rows.map((r) => <Cell key={r.key} fill={COLORS[r.key.toLowerCase()] ?? "#b8923f"} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
