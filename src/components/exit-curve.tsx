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
  const p = payload[0].payload;
  return (
    <div className="border border-ink bg-card px-3 py-2 font-mono text-[11px]">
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
              <stop offset="0%" stopColor="#0a0a09" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#0a0a09" stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--line)" strokeDasharray="2 5" vertical={false} />
          <XAxis
            dataKey="usdOut"
            type="number"
            tickFormatter={(v: number) => fmtUsd(v)}
            tick={{
              fontSize: 9,
              fontFamily: "var(--font-geist-mono)",
              fill: "var(--muted)",
            }}
            axisLine={{ stroke: "var(--ink)" }}
            tickLine={{ stroke: "var(--ink)" }}
            minTickGap={40}
          />
          <YAxis
            dataKey="impactPct"
            tickFormatter={(v: number) => `−${v}%`}
            tick={{
              fontSize: 9,
              fontFamily: "var(--font-geist-mono)",
              fill: "var(--muted)",
            }}
            axisLine={false}
            tickLine={false}
            width={44}
          />
          <Tooltip
            content={<ChartTooltip />}
            cursor={{ stroke: "var(--ink)", strokeDasharray: "3 3" }}
          />
          <Area
            type="monotone"
            dataKey="impactPct"
            stroke="var(--ink)"
            strokeWidth={2}
            fill="url(#exitFill)"
            dot={false}
            activeDot={{ r: 3, fill: "var(--ink)" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
