"use client";

import Link from "next/link";
import { useState } from "react";
import { GradeChip } from "@/components/grade-chip";
import { fmtPct, fmtUsd, shortMint } from "@/lib/format";
import type { WalletReport } from "@/lib/wallet";

interface SolanaProvider {
  connect(): Promise<{ publicKey: { toString(): string } }>;
  disconnect(): Promise<void>;
  publicKey?: { toString(): string } | null;
}

declare global {
  interface Window {
    phantom?: { solana?: SolanaProvider };
    solana?: SolanaProvider;
  }
}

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
      className={`rounded-lg border p-4 ${
        tone === "dark" ? "border-ink bg-ink text-paper" : "border-line bg-card"
      }`}
    >
      <p
        className={`font-mono text-[10px] uppercase tracking-[0.14em] ${
          tone === "dark" ? "text-paper/50" : "text-muted"
        }`}
      >
        {label}
      </p>
      <p className="tnum mt-2 font-mono text-2xl font-semibold tracking-[-0.02em]">
        {value}
      </p>
      {sub ? (
        <p
          className={`mt-1 text-[12px] ${
            tone === "dark" ? "text-paper/60" : "text-muted"
          }`}
        >
          {sub}
        </p>
      ) : null}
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
    const provider = window.phantom?.solana ?? window.solana;
    if (!provider) {
      setError(
        "No Solana wallet found in this browser. Install Phantom, or load the demo portfolio.",
      );
      return;
    }
    try {
      const resp = await provider.connect();
      await load(resp.publicKey.toString());
    } catch {
      setError("Wallet connection was rejected.");
    }
  }

  async function disconnect() {
    const provider = window.phantom?.solana ?? window.solana;
    try {
      await provider?.disconnect();
    } catch {
      // ignore
    }
    setData(null);
    setError(null);
  }

  if (!data) {
    return (
      <div className="rounded-xl border border-line bg-card p-6 sm:p-8">
        <h2 className="text-lg font-semibold tracking-[-0.02em]">
          Connect a wallet to see your exit risk.
        </h2>
        <p className="mt-2 max-w-lg text-[14px] leading-relaxed text-muted">
          Lifeboat reads your SPL balances over Solana RPC, prices them with
          Coingecko, then simulates selling each position into its own pools.
          Read-only: no signatures, no custody.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={connect}
            disabled={busy}
            className="inline-flex h-11 items-center rounded-md bg-ink px-5 font-mono text-xs uppercase tracking-[0.12em] text-paper transition-opacity hover:opacity-85 disabled:opacity-50"
          >
            {busy ? "Reading wallet…" : "Connect wallet"}
          </button>
          <button
            type="button"
            onClick={() => load("demo")}
            disabled={busy}
            className="inline-flex h-11 items-center rounded-md border border-line bg-paper px-5 font-mono text-xs uppercase tracking-[0.12em] transition-colors hover:border-ink disabled:opacity-50"
          >
            Try demo portfolio
          </button>
        </div>
        {error ? (
          <p className="mt-4 font-mono text-[11px] text-signal">{error}</p>
        ) : null}
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            {data.isDemo ? "Demo portfolio" : shortMint(data.owner, 5)}
          </span>
          {data.isDemo ? (
            <span className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
              fixture
            </span>
          ) : null}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => load(data.isDemo ? "demo" : data.owner)}
            disabled={busy}
            className="h-8 rounded-md border border-line px-3 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors hover:border-ink disabled:opacity-50"
          >
            {busy ? "Refreshing…" : "Refresh"}
          </button>
          <button
            type="button"
            onClick={disconnect}
            className="h-8 rounded-md border border-line px-3 font-mono text-[10px] uppercase tracking-[0.1em] transition-colors hover:border-ink"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Stat
          label="Portfolio value"
          value={fmtUsd(data.totalValueUsd)}
          sub={`${data.holdings.length} token positions + SOL`}
        />
        <Stat
          label="Sell everything now"
          value={fmtUsd(data.totalExitUsd)}
          sub="after real pool impact, not market price"
          tone="dark"
        />
        <Stat
          label="Exit haircut"
          value={fmtPct(data.haircut, 1)}
          sub={`on ${fmtUsd(data.assessedValueUsd)} assessed`}
        />
      </div>

      <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-card">
        <table className="w-full min-w-[680px] text-left">
          <thead>
            <tr className="border-b border-line font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              <th className="px-4 py-3 font-normal">Holding</th>
              <th className="px-4 py-3 text-right font-normal">Value</th>
              <th className="px-4 py-3 text-right font-normal">Your exit now</th>
              <th className="px-4 py-3 text-right font-normal">Impact</th>
              <th className="px-4 py-3 text-right font-normal">ECR</th>
              <th className="px-4 py-3 text-right font-normal">Grade</th>
            </tr>
          </thead>
          <tbody>
            {data.solValueUsd > 0 ? (
              <tr className="border-b border-line/70">
                <td className="px-4 py-3">
                  <span className="text-sm font-semibold">SOL</span>
                  <span className="ml-2 text-[12px] text-muted">Solana</span>
                  <span className="mt-0.5 block font-mono text-[10px] text-muted/80">
                    {data.solBalance.toFixed(3)} SOL
                  </span>
                </td>
                <td className="tnum px-4 py-3 text-right font-mono text-[13px]">
                  {fmtUsd(data.solValueUsd)}
                </td>
                <td className="tnum px-4 py-3 text-right font-mono text-[13px]">
                  {fmtUsd(data.solValueUsd)}
                </td>
                <td className="px-4 py-3 text-right font-mono text-[12px] text-muted">≈ 0%</td>
                <td className="px-4 py-3 text-right font-mono text-[12px] text-muted">–</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end">
                    <GradeChip grade="A" size="sm" />
                  </div>
                </td>
              </tr>
            ) : null}

            {data.holdings.map((h) => (
              <tr key={h.mint} className="border-b border-line/70 last:border-0">
                <td className="px-4 py-3">
                  <Link href={`/token/${h.mint}`} className="group block">
                    <span className="text-sm font-semibold group-hover:underline">
                      {h.symbol}
                    </span>
                    <span className="ml-2 text-[12px] text-muted">{h.name}</span>
                    <span className="mt-0.5 block font-mono text-[10px] text-muted/80">
                      {h.amount.toLocaleString("en-US", { maximumFractionDigits: 4 })} tokens
                    </span>
                  </Link>
                </td>
                <td className="tnum px-4 py-3 text-right font-mono text-[13px]">
                  {fmtUsd(h.valueUsd)}
                </td>
                <td className="tnum px-4 py-3 text-right font-mono text-[13px]">
                  {h.exitUsd === null ? (
                    <span className="text-muted">–</span>
                  ) : (
                    fmtUsd(h.exitUsd)
                  )}
                </td>
                <td className="tnum px-4 py-3 text-right font-mono text-[12px] text-muted">
                  {h.impactPct === null ? "–" : `−${(h.impactPct * 100).toFixed(1)}%`}
                </td>
                <td className="tnum px-4 py-3 text-right font-mono text-[12px]">
                  {h.ecr === null ? <span className="text-muted">–</span> : fmtPct(h.ecr, 2)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end">
                    {h.grade ? (
                      <GradeChip grade={h.grade} size="sm" />
                    ) : (
                      <span className="font-mono text-[11px] text-muted">–</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
        Top 25 holdings by value · first 4 assessed for exit depth · estimates,
        not quotes · {new Date(data.generatedAt).toISOString().slice(0, 16).replace("T", " ")} UTC
      </p>
      {error ? <p className="mt-2 font-mono text-[11px] text-signal">{error}</p> : null}
    </div>
  );
}
