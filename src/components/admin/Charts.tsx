"use client";

import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const AXIS = "#8995A5";
const GRID = "#202B36";
const ACCENT = "#00D69A";
const ACCENT2 = "#00B8D9";
const TOOLTIP = { background: "#101720", border: "1px solid #202B36", borderRadius: 8, color: "#E8EEF5" } as const;

export function VisitorsOverTime({ data }: { data: { date: string; count: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="date" stroke={AXIS} fontSize={11} tickLine={false} />
        <YAxis stroke={AXIS} fontSize={11} allowDecimals={false} tickLine={false} width={28} />
        <Tooltip contentStyle={TOOLTIP} cursor={{ fill: "#ffffff10" }} />
        <Bar dataKey="count" fill={ACCENT} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DistributionChart({ data }: { data: { name: string; count: number }[] }) {
  if (data.length === 0) return <p className="text-sm text-muted">No data.</p>;
  return (
    <ResponsiveContainer width="100%" height={Math.max(120, data.length * 36)}>
      <BarChart data={data} layout="vertical" margin={{ left: 8, right: 8 }}>
        <XAxis type="number" hide allowDecimals={false} />
        <YAxis type="category" dataKey="name" stroke={AXIS} fontSize={11} width={96} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={TOOLTIP} cursor={{ fill: "#ffffff10" }} />
        <Bar dataKey="count" fill={ACCENT2} radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
