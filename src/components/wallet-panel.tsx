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
      className={`flex flex-col justify-between p-5 ${
        tone === "dark"
          ? "bg-ink text-paper"
          : "bg-card text-ink"
      }`}
    >
      <p
        className={`font-mono text-[9px] uppercase tracking-[0.16em] ${
          tone === "dark" ? "text-paper/50" : "text-muted"
        }`}
      >
        {label}
      </p>
      <div className="mt-4">
        <p className="tnum font-mono text-3xl tracking-[-0.04em]">{value}</p>
        {sub ? (
          <p
            className={`mt-1 text-[11px] leading-snug ${
              tone === "dark" ? "text-paper/60" : "text-muted"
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
      <div className="border border-ink bg-card p-6 sm:p-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
              Read-only · no custody
            </p>
            <h2 className="mt-3 max-w-md text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
              Connect a wallet to see your exit risk.
              <span className="serif italic"> Not your price. Your exit.</span>
            </h2>
          </div>
          <span className="hidden size-10 shrink-0 items-center justify-center border border-ink font-mono text-xs sm:flex">
            ⛓
          </span>
        </div>

        <p className="mt-4 max-w-lg text-[13px] leading-relaxed text-muted">
          Lifeboat reads your SPL balances, prices them with Coingecko, then
          simulates selling each position into its own pools. Reading a wallet is
          read-only; the optional onchain receipt is the only signature.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={connect}
            disabled={busy}
            className="group inline-flex h-11 items-center gap-3 rounded-full bg-ink pl-5 pr-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-paper transition-transform duration-300 active:scale-[0.98] disabled:opacity-50"
          >
            {busy ? "Reading wallet…" : "Connect wallet"}
            <span className="flex size-8 items-center justify-center rounded-full bg-paper/10 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-px">
              ↗
            </span>
          </button>
          <button
            type="button"
            onClick={() => load("demo")}
            disabled={busy}
            className="inline-flex h-11 items-center rounded-full border border-ink px-5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors duration-500 hover:bg-ink hover:text-paper disabled:opacity-50"
          >
            Try demo portfolio
          </button>
        </div>

        {error ? (
          <p className="mt-4 max-w-md font-mono text-[10px] tracking-[0.06em] text-ink">
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            {data.isDemo ? "Demo portfolio" : shortMint(data.owner, 5)}
          </span>
          {data.isDemo ? (
            <span className="border border-ink px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em]">
              Fixture
            </span>
          ) : null}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => load(data.isDemo ? "demo" : data.owner)}
            disabled={busy}
            className="h-8 rounded-full border border-ink px-3 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors duration-500 hover:bg-ink hover:text-paper disabled:opacity-50"
          >
            {busy ? "Refreshing…" : "Refresh"}
          </button>
          <button
            type="button"
            onClick={disconnect}
            className="h-8 rounded-full border border-ink px-3 font-mono text-[9px] uppercase tracking-[0.12em] transition-colors duration-500 hover:bg-ink hover:text-paper"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="mt-4 grid divide-y divide-ink border border-ink sm:grid-cols-3 sm:divide-x sm:divide-y-0">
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

      <div className="mt-6 border-t border-ink">
        <div className="hidden grid-cols-[1.6fr_1fr_1fr_0.7fr_0.7fr_auto] gap-4 border-b border-line py-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted sm:grid">
          <span>Holding</span>
          <span className="text-right">Value</span>
          <span className="text-right">Your exit now</span>
          <span className="text-right">Impact</span>
          <span className="text-right">ECR</span>
          <span className="w-8 text-right">G</span>
        </div>

        {data.solValueUsd > 0 ? (
          <div className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-line py-3 sm:grid-cols-[1.6fr_1fr_1fr_0.7fr_0.7fr_auto] sm:px-1">
            <div>
              <span className="text-sm font-semibold">SOL</span>
              <span className="ml-2 text-[11px] text-muted">Solana</span>
              <span className="mt-0.5 block font-mono text-[9px] text-muted">
                {data.solBalance.toFixed(3)} SOL
              </span>
            </div>
            <span className="tnum hidden text-right font-mono text-[12px] sm:block">
              {fmtUsd(data.solValueUsd)}
            </span>
            <span className="tnum text-right font-mono text-[12px]">
              {fmtUsd(data.solValueUsd)}
            </span>
            <span className="hidden text-right font-mono text-[10px] text-muted sm:block">
              ≈ 0%
            </span>
            <span className="hidden text-right font-mono text-[10px] text-muted sm:block">
              –
            </span>
            <span className="flex w-8 justify-end">
              <GradeChip grade="A" size="sm" />
            </span>
          </div>
        ) : null}

        {data.holdings.map((h) => (
          <div
            key={h.mint}
            className="group grid grid-cols-[1fr_auto_auto] items-center gap-4 border-b border-line py-3 transition-colors duration-500 hover:bg-ink hover:text-paper sm:grid-cols-[1.6fr_1fr_1fr_0.7fr_0.7fr_auto] sm:px-1"
          >
            <div className="min-w-0">
              <Link href={`/token/${h.mint}`} className="block">
                <span className="text-sm font-semibold group-hover:underline">
                  {h.symbol}
                </span>
                <span className="ml-2 truncate text-[11px] text-muted transition-colors group-hover:text-paper/60">
                  {h.name}
                </span>
                <span className="mt-0.5 block font-mono text-[9px] text-muted/80 transition-colors group-hover:text-paper/40">
                  {h.amount.toLocaleString("en-US", { maximumFractionDigits: 4 })}{" "}
                  tokens
                </span>
              </Link>
            </div>
            <span className="tnum hidden text-right font-mono text-[12px] sm:block">
              {fmtUsd(h.valueUsd)}
            </span>
            <span className="tnum text-right font-mono text-[12px]">
              {h.exitUsd === null ? "–" : fmtUsd(h.exitUsd)}
            </span>
            <span className="tnum hidden text-right font-mono text-[10px] text-muted transition-colors group-hover:text-paper/50 sm:block">
              {h.impactPct === null ? "–" : `−${(h.impactPct * 100).toFixed(1)}%`}
            </span>
            <span className="tnum hidden text-right font-mono text-[10px] sm:block">
              {h.ecr === null ? "–" : fmtPct(h.ecr, 2)}
            </span>
            <span className="flex w-8 justify-end">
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
        Top 25 holdings by value · first 4 assessed for exit depth · estimates,
        not quotes ·{" "}
        {new Date(data.generatedAt).toISOString().slice(0, 16).replace("T", " ")}{" "}
        UTC
      </p>
      {error ? (
        <p className="mt-2 font-mono text-[10px] text-ink">{error}</p>
      ) : null}
    </div>
  );
}
