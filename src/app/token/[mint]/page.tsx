import Link from "next/link";
import { CrowdedGauge } from "@/components/crowded-gauge";
import { ExitCurve } from "@/components/exit-curve";
import { GradeChip } from "@/components/grade-chip";
import { ShareButton } from "@/components/share-button";
import { StampButton } from "@/components/stamp-button";
import { fmtPct, fmtPrice, fmtUsd, shortMint } from "@/lib/format";
import { getExitReport } from "@/lib/report";
import type { ExitReport, Grade } from "@/lib/types";

function gradeCopy(grade: Grade): string {
  switch (grade) {
    case "A":
      return "Deep exit relative to size. Holder concentration is not blocking the door.";
    case "B":
      return "Reasonable exit depth, but a large holder sale would still bite.";
    case "C":
      return "Mid. Size matters here: exiting a big position takes patience.";
    case "D":
      return "Thin exit. Treat size as the enemy.";
    default:
      return "Very thin exit. Most of this market cap is paper.";
  }
}

function Ladder({ report }: { report: ExitReport }) {
  const cells: Array<[string, number]> = [
    ["−5%", report.capacity.at5Pct],
    ["−10%", report.capacity.at10Pct],
    ["−20%", report.capacity.at20Pct],
    ["−35%", report.capacity.at35Pct],
  ];
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {cells.map(([label, usd], i) => (
        <div
          key={label}
          className={`rounded-lg border p-4 ${
            i === 2 ? "border-ink bg-card" : "border-line bg-card/60"
          }`}
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            Impact budget {label}
          </p>
          <p className="tnum mt-2 font-mono text-xl font-semibold tracking-[-0.02em]">
            {fmtUsd(usd)}
          </p>
          <p className="mt-1 font-mono text-[10px] text-muted">
            can exit before {label}
          </p>
        </div>
      ))}
    </div>
  );
}

export default async function TokenPage({
  params,
}: {
  params: Promise<{ mint: string }>;
}) {
  const { mint } = await params;

  let report: ExitReport;
  try {
    report = await getExitReport(decodeURIComponent(mint));
  } catch {
    return (
      <section className="mx-auto w-full max-w-6xl px-5 py-20">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
          404 · token not found
        </p>
        <h1 className="mt-4 max-w-xl text-3xl font-semibold tracking-[-0.03em]">
          No exit data for that mint.
        </h1>
        <p className="mt-3 max-w-lg text-[15px] text-muted">
          In demo mode only the tokens on the Exit Board exist. Paste one of their
          mint addresses, or a symbol like DEMO.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex h-10 items-center rounded-md bg-ink px-4 font-mono text-xs uppercase tracking-[0.12em] text-paper"
        >
          Back to the board
        </Link>
      </section>
    );
  }

  const { token, capacity, crowdedExit, ecrRange } = report;
  const showRange =
    Math.abs(capacity.at20PctOptimistic - capacity.at20PctPessimistic) >
    capacity.at20Pct * 0.02;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10">
      <Link
        href="/"
        className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-ink"
      >
        ← Exit board
      </Link>

      {/* Hero */}
      <section className="mt-5 rounded-xl bg-ink p-6 text-paper sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                {token.symbol}
              </h1>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-paper/50">
                {token.name}
              </span>
            </div>
            <p className="mt-1 font-mono text-[11px] text-paper/40">
              {shortMint(token.mint, 6)}
            </p>
          </div>
          <GradeChip grade={report.grade} size="lg" />
        </div>

        <div className="mt-6 grid gap-6 border-t border-paper/15 pt-6 sm:grid-cols-[1.4fr_1fr] sm:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-paper/50">
              Exit capacity before −20% impact
            </p>
            <p className="tnum mt-2 font-mono text-5xl font-semibold tracking-[-0.04em] sm:text-6xl">
              {fmtUsd(capacity.at20Pct)}
            </p>
            <p className="mt-3 max-w-md text-[13px] leading-relaxed text-paper/70">
              {gradeCopy(report.grade)}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-1">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-paper/50">
                ECR
              </p>
              <p className="tnum mt-1 font-mono text-2xl font-semibold">
                {fmtPct(report.ecr, 1)}
              </p>
              {showRange ? (
                <p className="tnum mt-0.5 font-mono text-[10px] text-paper/40">
                  CLMM range {fmtPct(ecrRange[0], 1)} – {fmtPct(ecrRange[1], 1)}
                </p>
              ) : null}
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-paper/50">
                Market cap
              </p>
              <p className="tnum mt-1 font-mono text-2xl font-semibold">
                {fmtUsd(token.marketCapUsd)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Identity strip */}
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border border-line bg-card px-4 py-3 font-mono text-[11px] text-muted">
        <span>
          Price <span className="tnum text-ink">{fmtPrice(token.priceUsd)}</span>
        </span>
        <span>
          FDV <span className="tnum text-ink">{fmtUsd(token.fdvUsd)}</span>
        </span>
        {token.holderCount ? (
          <span>
            Holders <span className="tnum text-ink">{token.holderCount.toLocaleString()}</span>
          </span>
        ) : null}
        <span>
          Pools <span className="tnum text-ink">{token.pools.length}</span>
        </span>
        <span className="ml-auto">
          Spot <span className="tnum text-ink">{fmtPrice(report.spotPriceUsd)}</span>
        </span>
      </div>

      <div className="mt-8">
        <Ladder report={report} />
      </div>

      {/* Curve + crowded */}
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <section className="rounded-lg border border-line bg-card p-5 lg:col-span-2">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-sm font-semibold">The exit curve</h2>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              USD out vs price impact
            </span>
          </div>
          <p className="mt-1 text-[13px] text-muted">
            Each step is the next dollar routed to the pool paying the best
            marginal price.
          </p>
          <div className="mt-4">
            <ExitCurve data={report.curve} />
          </div>
        </section>

        <section className="rounded-lg border border-line bg-card p-5">
          <CrowdedGauge
            squeeze={crowdedExit.squeeze}
            queueUsd={crowdedExit.queueUsd}
            capacity20={capacity.at20Pct}
            top10Pct={crowdedExit.top10HolderPct}
          />
        </section>
      </div>

      {/* Pools */}
      <section className="mt-4 rounded-lg border border-line bg-card">
        <div className="flex items-baseline justify-between gap-3 border-b border-line px-5 py-4">
          <h2 className="text-sm font-semibold">Where the liquidity lives</h2>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            {report.poolTable.length} pools · share of −20% capacity
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left">
            <thead>
              <tr className="border-b border-line font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                <th className="px-5 py-3 font-normal">Pool</th>
                <th className="px-5 py-3 font-normal">Type</th>
                <th className="px-5 py-3 text-right font-normal">Reserves</th>
                <th className="px-5 py-3 text-right font-normal">Fee</th>
                <th className="px-5 py-3 text-right font-normal">Share</th>
              </tr>
            </thead>
            <tbody>
              {report.poolTable.map((p) => (
                <tr key={p.id} className="border-b border-line/60 last:border-0">
                  <td className="px-5 py-3 font-mono text-[12px]">{p.dex}</td>
                  <td className="px-5 py-3 font-mono text-[11px] text-muted">
                    {p.clmm ? "CLMM" : "AMM"}
                  </td>
                  <td className="tnum px-5 py-3 text-right font-mono text-[12px]">
                    {fmtUsd(p.reserveUsd)}
                  </td>
                  <td className="tnum px-5 py-3 text-right font-mono text-[12px] text-muted">
                    {(p.feeBps / 100).toFixed(2)}%
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-3">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-line/70">
                        <div
                          className="h-full rounded-full bg-ink"
                          style={{ width: `${Math.min(100, p.shareOfCapacity * 100)}%` }}
                        />
                      </div>
                      <span className="tnum w-12 text-right font-mono text-[11px]">
                        {fmtPct(p.shareOfCapacity, 0)}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Actions + assumptions */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <ShareButton />
          <StampButton mint={token.mint} />
        </div>
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          Generated {new Date(report.generatedAt).toISOString().slice(0, 16).replace("T", " ")} UTC
        </p>
      </div>

      <details className="mt-4 rounded-lg border border-line bg-card/60 px-5 py-4 text-[13px] text-muted">
        <summary className="cursor-pointer font-mono text-[11px] uppercase tracking-[0.12em] text-ink">
          Assumptions & limits
        </summary>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          {report.assumptions.map((a) => (
            <li key={a}>{a}</li>
          ))}
          <li>
            Not a quote and not financial advice. Real execution adds MEV, priority
            fees and routing across venues we do not model.
          </li>
        </ul>
      </details>
    </div>
  );
}
