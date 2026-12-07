"use client";

import Link from "next/link";
import { useState } from "react";
import { GradeChip } from "@/components/grade-chip";
import { fmtPct, fmtUsd, shortMint } from "@/lib/format";
import { getSolanaProvider } from "@/lib/solana-window";
import type { WalletReport } from "@/lib/wallet";

function Stat({
  label,
  value,
  sub,
  tone = "light",
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: "light" | "dark";
}) {
  return (
    <div
      className={`flex flex-col justify-between px-6 py-6 ${
        tone === "dark" ? "bg-ink text-paper" : "bg-card text-ink"
      }`}
    >
      <p
        className={`font-mono text-[9px] uppercase tracking-[0.15em] ${
          tone === "dark" ? "text-paper/45" : "text-muted"
        }`}
      >
        {label}
      </p>
      <div className="mt-5">
        <p className="tnum font-mono text-[28px] tracking-[-0.03em]">{value}</p>
        {sub ? (
          <p
            className={`mt-1 text-[11px] leading-snug ${
              tone === "dark" ? "text-paper/55" : "text-muted"
            }`}
          >
            {sub}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function WalletPanel() {
  const [data, setData] = useState<WalletReport | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load(owner: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/wallet/${encodeURIComponent(owner)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Wallet lookup failed");
      setData(json as WalletReport);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Wallet lookup failed");
    } finally {
      setBusy(false);
    }
  }

  async function connect() {
    const provider = getSolanaProvider();
    if (!provider) {
      setError("No Solana wallet found. Install Phantom, or load the demo.");
      return;
    }
    try {
      const resp = await provider.connect();
      await load(resp.publicKey.toString());
    } catch {
      setError("Connection rejected.");
    }
  }

  async function disconnect() {
    const provider = getSolanaProvider();
    try {
      await provider?.disconnect?.();
    } catch {
      // ignore
    }
    setData(null);
    setError(null);
  }

  if (!data) {
    return (
      <div className="rounded-[26px] border border-line bg-card p-7 sm:p-10">
        <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
          Read-only
        </p>
        <h2 className="mt-3 max-w-md text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
          Connect to see your exit.
        </h2>
        <p className="mt-3 max-w-md text-[13px] leading-relaxed text-muted">
          Balances in, exit value out.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={connect}
            disabled={busy}
            className="group inline-flex h-11 items-center gap-3 rounded-full bg-ink pl-5 pr-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-paper transition-transform duration-300 active:scale-[0.98] disabled:opacity-50"
          >
            {busy ? "Reading…" : "Connect wallet"}
            <span className="flex size-8 items-center justify-center rounded-full bg-paper/10 transition-transform duration-500 group-hover:translate-x-0.5">
              ↗
            </span>
          </button>
          <button
            type="button"
            onClick={() => load("demo")}
            disabled={busy}
            className="inline-flex h-11 items-center rounded-full border border-ink px-5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors duration-300 hover:bg-ink hover:text-paper disabled:opacity-50"
          >
            Demo
          </button>
        </div>

        {error ? (
          <p className="mt-4 max-w-md font-mono text-[10px] text-ink">{error}</p>
        ) : null}
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
          {data.isDemo ? "Demo portfolio" : shortMint(data.owner, 5)}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => load(data.isDemo ? "demo" : data.owner)}
            disabled={busy}
            className="h-8 rounded-full border border-line px-3.5 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors duration-300 hover:border-ink disabled:opacity-50"
          >
            {busy ? "…" : "Refresh"}
          </button>
          <button
            type="button"
            onClick={disconnect}
            className="h-8 rounded-full border border-line px-3.5 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors duration-300 hover:border-ink"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-px overflow-hidden rounded-[24px] border border-line bg-line sm:grid-cols-3">
        <Stat
          label="Value"
          value={fmtUsd(data.totalValueUsd)}
          sub={`${data.holdings.length} positions + SOL`}
        />
        <Stat
          label="Exit now"
          value={fmtUsd(data.totalExitUsd)}
          sub="after pool impact"
          tone="dark"
        />
        <Stat
          label="Haircut"
          value={fmtPct(data.haircut, 1)}
          sub={`on ${fmtUsd(data.assessedValueUsd)}`}
        />
      </div>

      <div className="mt-6 overflow-hidden rounded-[24px] border border-line bg-card">
        <div className="hidden grid-cols-[1.6fr_1fr_1fr_0.7fr_0.7fr_auto] gap-4 border-b border-line px-5 py-2.5 font-mono text-[9px] uppercase tracking-[0.15em] text-muted sm:grid">
          <span>Holding</span>
          <span className="text-right">Value</span>
          <span className="text-right">Exit now</span>
          <span className="text-right">Impact</span>
          <span className="text-right">ECR</span>
          <span className="w-7 text-right">G</span>
        </div>

        {data.solValueUsd > 0 ? (
          <div className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-line/70 px-5 py-3 sm:grid-cols-[1.6fr_1fr_1fr_0.7fr_0.7fr_auto]">
            <div>
              <span className="text-[14px] font-semibold">SOL</span>
              <span className="ml-2 font-mono text-[9px] text-muted">
                {data.solBalance.toFixed(2)}
              </span>
            </div>
            <span className="tnum hidden text-right font-mono text-[12px] sm:block">
              {fmtUsd(data.solValueUsd)}
            </span>
            <span className="tnum text-right font-mono text-[12px]">
              {fmtUsd(data.solValueUsd)}
            </span>
            <span className="hidden text-right font-mono text-[10px] text-muted sm:block">
              ≈0%
            </span>
            <span className="hidden text-right font-mono text-[10px] text-muted sm:block">
              –
            </span>
            <span className="flex w-7 justify-end">
              <GradeChip grade="A" size="sm" />
            </span>
          </div>
        ) : null}

        {data.holdings.map((h) => (
          <div
            key={h.mint}
            className="group grid grid-cols-[1fr_auto_auto] items-center gap-4 border-b border-line/70 px-5 py-3.5 transition-colors duration-300 last:border-0 hover:bg-ink/[0.035] sm:grid-cols-[1.6fr_1fr_1fr_0.7fr_0.7fr_auto]"
          >
            <div className="min-w-0">
              <Link href={`/token/${h.mint}`} className="block">
                <span className="text-[14px] font-semibold group-hover:underline">
                  {h.symbol}
                </span>
                <span className="ml-2 truncate text-[11px] text-muted">
                  {h.name}
                </span>
                <span className="mt-0.5 block font-mono text-[9px] text-muted/70">
                  {h.amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                </span>
              </Link>
            </div>
            <span className="tnum hidden text-right font-mono text-[12px] sm:block">
              {fmtUsd(h.valueUsd)}
            </span>
            <span className="tnum text-right font-mono text-[12px]">
              {h.exitUsd === null ? "–" : fmtUsd(h.exitUsd)}
            </span>
            <span className="tnum hidden text-right font-mono text-[10px] text-muted sm:block">
              {h.impactPct === null ? "–" : `−${(h.impactPct * 100).toFixed(1)}%`}
            </span>
            <span className="tnum hidden text-right font-mono text-[10px] sm:block">
              {h.ecr === null ? "–" : fmtPct(h.ecr, 2)}
            </span>
            <span className="flex w-7 justify-end">
              {h.grade ? (
                <GradeChip grade={h.grade} size="sm" />
              ) : (
                <span className="font-mono text-[10px] text-muted">–</span>
              )}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
        Top 25 · first 4 assessed · estimates, not quotes
      </p>
      {error ? (
        <p className="mt-2 font-mono text-[10px] text-ink">{error}</p>
      ) : null}
    </div>
  );
}
