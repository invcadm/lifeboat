import Link from "next/link";
import { notFound } from "next/navigation";
import { CrowdedGauge } from "@/components/crowded-gauge";
import { CopyLine } from "@/components/copy-line";
import { ExitCurve } from "@/components/exit-curve";
import { GradeChip } from "@/components/grade-chip";
import { ShareButton } from "@/components/share-button";
import { StampButton } from "@/components/stamp-button";
import { TiltCard } from "@/components/tilt-card";
import { fmtPct, fmtPrice, fmtUsd, shortMint } from "@/lib/format";
import { getExitReport } from "@/lib/report";
import type { ExitReport, Grade } from "@/lib/types";

// One decimal is fine for normal ECRs, but tiny-but-nonzero ratios would
// render as "0.0%" and read as exactly zero.
function fmtEcrPct(fraction: number): string {
  const digits = fraction > 0 && fraction < 0.001 ? 3 : 1;
  return fmtPct(fraction, digits);
}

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
    <div className="grid grid-cols-2 border-t border-paper/20 sm:grid-cols-4">
      {cells.map(([label, usd], i) => (
        <div
          key={label}
          className={`px-1 py-4 sm:px-4 ${
            i > 0 ? "sm:border-l sm:border-paper/20" : ""
          } ${i % 2 === 1 ? "border-l border-paper/20 pl-4 sm:pl-4" : ""}`}
        >
          <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-paper/50">
            Budget {label}
          </p>
          <p className="tnum mt-2 font-mono text-xl font-medium tracking-[-0.02em] sm:text-2xl">
            {fmtUsd(usd)}
          </p>
          <p className="mt-1 font-mono text-[9px] text-paper/40">exitable</p>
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
    notFound();
  }

  const { token, capacity, crowdedExit, ecrRange } = report;
  const showRange =
    Math.abs(capacity.at20PctOptimistic - capacity.at20PctPessimistic) >
    capacity.at20Pct * 0.02;
  const rangeLo = Math.min(ecrRange[0], ecrRange[1]);
  const rangeHi = Math.max(ecrRange[0], ecrRange[1]);

  return (
    <div className="mx-auto w-full max-w-[1400px] px-5 py-10 lg:px-8">
      <Link
        href="/"
        className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted transition-colors hover:text-ink"
      >
        <span className="transition-transform duration-500 group-hover:-translate-x-1">
          ←
        </span>
        Exit board
      </Link>

      {/* Header */}
      <div className="mt-6 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted">
            Exit report · {token.pools.length} pools
          </p>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="text-5xl font-semibold tracking-[-0.05em] sm:text-7xl">
              {token.symbol}
            </h1>
            <span className="serif text-xl italic text-muted">{token.name}</span>
          </div>
          <p className="mt-1 font-mono text-[10px] tracking-[0.06em] text-muted">
            {shortMint(token.mint, 6)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <GradeChip grade={report.grade} size="lg" />
          <div className="flex flex-wrap gap-2">
            <ShareButton />
            <StampButton mint={token.mint} />
          </div>
        </div>
      </div>

      {/* Identity strip */}
      <dl className="mt-8 grid grid-cols-2 border-y border-ink sm:grid-cols-4">
        {[
          ["Price", fmtPrice(token.priceUsd)],
          ["Market cap", fmtUsd(token.marketCapUsd)],
          ["FDV", fmtUsd(token.fdvUsd)],
          [
            "Holders",
            token.holderCount ? token.holderCount.toLocaleString() : "–",
          ],
        ].map(([label, value], i) => (
          <div
            key={label}
            className={`py-3 ${i > 0 ? "border-l border-line pl-4" : "pr-4"} ${
              i === 2 ? "sm:border-l sm:pl-4" : ""
            }`}
          >
            <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
              {label}
            </dt>
            <dd className="tnum mt-1 font-mono text-sm">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-3 max-w-xl">
        <CopyLine value={`/api/exit/${token.mint}`} />
      </div>

      {/* Hero panel */}
      <TiltCard className="mt-6" max={2.5}>
        <div className="corner-ticks relative border border-ink bg-ink/5 p-1.5">
          <section className="bg-ink p-5 text-paper sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-paper/50">
                Exit capacity before −20% impact
              </p>
              <p className="tnum font-mono text-[10px] text-paper/40">
                spot {fmtPrice(report.spotPriceUsd)}
              </p>
            </div>

            <div className="mt-3 grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-end">
              <div>
                <p className="tnum font-mono text-[3.2rem] leading-none font-medium tracking-[-0.05em] sm:text-7xl lg:text-[5rem]">
                  {fmtUsd(capacity.at20Pct)}
                </p>
                <p className="serif mt-4 max-w-md text-lg italic leading-snug text-paper/70">
                  {gradeCopy(report.grade)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-paper/50">
                    ECR
                  </p>
                  <p className="tnum mt-1 font-mono text-3xl tracking-[-0.03em]">
                    {fmtEcrPct(report.ecr)}
                  </p>
                  {showRange ? (
                    <p className="tnum mt-1 font-mono text-[9px] text-paper/40">
                      CLMM range {fmtEcrPct(rangeLo)} – {fmtEcrPct(rangeHi)}
                    </p>
                  ) : null}
                </div>
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-paper/50">
                    Crowd multiple
                  </p>
                  <p className="tnum mt-1 font-mono text-3xl tracking-[-0.03em]">
                    {Number.isFinite(crowdedExit.squeeze)
                      ? `${crowdedExit.squeeze.toFixed(1)}×`
                      : "∞"}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <Ladder report={report} />
            </div>
          </section>
        </div>
      </TiltCard>

      {/* Curve + crowded */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="border border-ink bg-card p-5 lg:col-span-2">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-sm font-semibold tracking-[-0.01em]">
              The exit curve
            </h2>
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
              USD out vs impact
            </span>
          </div>
          <p className="mt-1 max-w-md text-[13px] leading-relaxed text-muted">
            Each step routes the next dollar to the pool paying the best marginal
            price.
          </p>
          <div className="mt-4">
            <ExitCurve data={report.curve} />
          </div>
        </section>

        <section className="border border-ink bg-card p-5">
          <CrowdedGauge
            squeeze={crowdedExit.squeeze}
            queueUsd={crowdedExit.queueUsd}
            capacity20={capacity.at20Pct}
            top10Pct={crowdedExit.top10HolderPct}
            known={crowdedExit.top10Known}
          />
        </section>
      </div>

      {/* Pools */}
      <section className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-2xl font-semibold tracking-[-0.03em]">
            Where the liquidity lives
          </h2>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
            Share of −20% capacity
          </span>
        </div>

        <div className="mt-4 border-t border-ink">
          <div className="hidden grid-cols-[1.2fr_0.6fr_1fr_0.6fr_1.2fr] gap-4 border-b border-line py-2 font-mono text-[9px] uppercase tracking-[0.16em] text-muted sm:grid">
            <span>Pool</span>
            <span>Type</span>
            <span className="text-right">Reserves</span>
            <span className="text-right">Fee</span>
            <span className="text-right">Share</span>
          </div>
          {report.poolTable.map((p) => (
            <div
              key={p.id}
              className="group grid grid-cols-[1fr_auto] items-center gap-4 border-b border-line py-3 transition-colors duration-500 hover:bg-ink hover:text-paper sm:grid-cols-[1.2fr_0.6fr_1fr_0.6fr_1.2fr] sm:px-1"
            >
              <span className="font-mono text-[12px] capitalize">{p.dex}</span>
              <span className="hidden font-mono text-[10px] uppercase text-muted transition-colors group-hover:text-paper/50 sm:block">
                {p.clmm ? "CLMM" : "AMM"}
              </span>
              <span className="tnum text-right font-mono text-[12px]">
                {fmtUsd(p.reserveUsd)}
              </span>
              <span className="tnum hidden text-right font-mono text-[12px] text-muted transition-colors group-hover:text-paper/50 sm:block">
                {(p.feeBps / 100).toFixed(2)}%
              </span>
              <span className="col-span-2 flex items-center justify-end gap-3 sm:col-span-1">
                <span className="h-1 w-16 overflow-hidden bg-line/70 sm:w-24">
                  <span
                    className="block h-full bg-ink transition-colors group-hover:bg-paper"
                    style={{ width: `${Math.min(100, p.shareOfCapacity * 100)}%` }}
                  />
                </span>
                <span className="tnum w-12 text-right font-mono text-[11px]">
                  {fmtPct(p.shareOfCapacity, 0)}
                </span>
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Footer meta */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
        <span>
          Generated{" "}
          {new Date(report.generatedAt).toISOString().slice(0, 16).replace("T", " ")}{" "}
          UTC
        </span>
        <span>Estimates, not quotes · not financial advice</span>
      </div>

      <details className="mt-4 border-t border-ink pt-4 text-[13px] text-muted">
        <summary className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.16em] text-ink">
          Assumptions & limits
        </summary>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          {report.assumptions.map((a) => (
            <li key={a}>{a}</li>
          ))}
          <li>
            Real execution adds MEV, priority fees and routing across venues we do
            not model.
          </li>
        </ul>
      </details>
    </div>
  );
}
