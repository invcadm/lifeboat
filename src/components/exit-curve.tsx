"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { fmtPrice, fmtUsd } from "@/lib/format";

interface Point {
  usdOut: number;
  impactPct: number;
  avgPriceUsd: number;
}

interface TooltipEntry {
  active?: boolean;
  payload?: Array<{ payload: Point }>;
}

function ChartTooltip({ active, payload }: TooltipEntry) {
  if (!active || !payload?.length) return null;
  const p: Point = payload[0].payload;
  return (
    <div className="rounded-md border border-line bg-card px-3 py-2 font-mono text-[11px] shadow-sm">
      <div className="tnum">Exit {fmtUsd(p.usdOut)}</div>
      <div className="text-muted">
        Impact −{p.impactPct.toFixed(1)}% · avg {fmtPrice(p.avgPriceUsd)}
      </div>
    </div>
  );
}

export function ExitCurve({ data }: { data: Point[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 4, left: 0 }}>
          <defs>
            <linearGradient id="exitFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--signal)" stopOpacity={0.28} />
              <stop offset="100%" stopColor="var(--signal)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--line)" strokeDasharray="2 4" vertical={false} />
          <XAxis
            dataKey="usdOut"
            type="number"
            tickFormatter={(v: number) => fmtUsd(v)}
            tick={{ fontSize: 10, fontFamily: "var(--font-geist-mono)", fill: "var(--muted)" }}
            axisLine={{ stroke: "var(--line)" }}
            tickLine={false}
            minTickGap={36}
          />
          <YAxis
            dataKey="impactPct"
            tickFormatter={(v: number) => `−${v}%`}
            tick={{ fontSize: 10, fontFamily: "var(--font-geist-mono)", fill: "var(--muted)" }}
            axisLine={false}
            tickLine={false}
            width={48}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: "var(--ink)", strokeDasharray: "3 3" }} />
          <Area
            type="monotone"
            dataKey="impactPct"
            stroke="var(--signal)"
            strokeWidth={2}
            fill="url(#exitFill)"
            dot={false}
            activeDot={{ r: 3, fill: "var(--signal)" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
