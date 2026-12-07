import Link from "next/link";
import { notFound } from "next/navigation";
import { CrowdedGauge } from "@/components/crowded-gauge";
import { ExitCurve } from "@/components/exit-curve";
import { GradeChip } from "@/components/grade-chip";
import { ShareButton } from "@/components/share-button";
import { StampButton } from "@/components/stamp-button";
import { TiltCard } from "@/components/tilt-card";
import { fmtPct, fmtPrice, fmtUsd, shortMint } from "@/lib/format";
import { getExitReport } from "@/lib/report";
import type { ExitReport, Grade } from "@/lib/types";

function fmtEcrPct(fraction: number): string {
  const digits = fraction > 0 && fraction < 0.001 ? 3 : 1;
  return fmtPct(fraction, digits);
}

function verdict(grade: Grade): string {
  if (grade === "A") return "Deep exit";
  if (grade === "B") return "Good depth";
  if (grade === "C") return "Mid depth";
  if (grade === "D") return "Thin exit";
  return "Mostly paper";
}

function Ladder({ report }: { report: ExitReport }) {
  const cells: Array<[string, number]> = [
    ["−5%", report.capacity.at5Pct],
    ["−10%", report.capacity.at10Pct],
    ["−20%", report.capacity.at20Pct],
    ["−35%", report.capacity.at35Pct],
  ];
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[18px] bg-paper/20 sm:grid-cols-4">
      {cells.map(([label, usd], i) => (
        <div
          key={label}
          className={`px-4 py-4 ${i === 2 ? "bg-paper/20" : "bg-paper/[0.07]"}`}
        >
          <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-paper/50">
            {label}
          </p>
          <p className="tnum mt-2 font-mono text-lg tracking-[-0.01em]">
            {fmtUsd(usd)}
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
    notFound();
  }

  const { token, capacity, crowdedExit, ecrRange } = report;
  const showRange =
    Math.abs(capacity.at20PctOptimistic - capacity.at20PctPessimistic) >
    capacity.at20Pct * 0.02;
  const rangeLo = Math.min(ecrRange[0], ecrRange[1]);
  const rangeHi = Math.max(ecrRange[0], ecrRange[1]);

  return (
    <div className="mx-auto w-full max-w-[1360px] px-5 py-10 lg:px-8 lg:py-14">
      <Link
        href="/"
        className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.15em] text-muted transition-colors hover:text-ink"
      >
        <span className="transition-transform duration-500 group-hover:-translate-x-1">
          ←
        </span>
        Board
      </Link>

      <div className="mt-7 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="text-5xl font-semibold tracking-[-0.045em] sm:text-7xl">
              {token.symbol}
            </h1>
            <span className="serif text-lg italic text-muted">{token.name}</span>
          </div>
          <p className="mt-1 font-mono text-[10px] text-muted">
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

      {/* Identity */}
      <dl className="mt-9 grid grid-cols-2 gap-px overflow-hidden rounded-[20px] border border-line bg-line sm:grid-cols-4">
        {[
          ["Price", fmtPrice(token.priceUsd)],
          ["Market cap", fmtUsd(token.marketCapUsd)],
          ["FDV", fmtUsd(token.fdvUsd)],
          ["Holders", token.holderCount ? token.holderCount.toLocaleString() : "–"],
        ].map(([label, value]) => (
          <div key={label} className="bg-card px-5 py-4">
            <dt className="font-mono text-[9px] uppercase tracking-[0.15em] text-muted">
              {label}
            </dt>
            <dd className="tnum mt-1.5 font-mono text-[13px]">{value}</dd>
          </div>
        ))}
      </dl>

      {/* Hero */}
      <TiltCard className="mt-6" max={2}>
        <div className="bezel">
          <section className="bezel-core overflow-hidden bg-ink p-6 text-paper sm:p-9">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-paper/45">
                Exitable before −20%
              </p>
              <p className="tnum font-mono text-[10px] text-paper/35">
                spot {fmtPrice(report.spotPriceUsd)}
              </p>
            </div>

            <div className="mt-3 grid gap-7 lg:grid-cols-[1.4fr_1fr] lg:items-end">
              <div>
                <p className="tnum font-mono text-[3rem] leading-none font-medium tracking-[-0.05em] sm:text-7xl lg:text-[4.6rem]">
                  {fmtUsd(capacity.at20Pct)}
                </p>
                <p className="serif mt-3 text-lg italic text-paper/65">
                  {verdict(report.grade)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-5">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-paper/45">
                    ECR
                  </p>
                  <p className="tnum mt-1 font-mono text-2xl tracking-[-0.02em]">
                    {fmtEcrPct(report.ecr)}
                  </p>
                  {showRange ? (
                    <p className="tnum mt-1 font-mono text-[9px] text-paper/35">
                      {fmtEcrPct(rangeLo)} – {fmtEcrPct(rangeHi)}
                    </p>
                  ) : null}
                </div>
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-paper/45">
                    Crowd
                  </p>
                  <p className="tnum mt-1 font-mono text-2xl tracking-[-0.02em]">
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

      {/* Curve + crowd */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="rounded-[24px] border border-line bg-card p-6 lg:col-span-2">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-[14px] font-semibold">Exit curve</h2>
            <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
              USD out vs impact
            </span>
          </div>
          <div className="mt-3">
            <ExitCurve data={report.curve} />
          </div>
        </section>

        <section className="rounded-[24px] border border-line bg-card p-6">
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
      <section className="mt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-2xl font-semibold tracking-[-0.03em]">Pools</h2>
          <span className="font-mono text-[9px] uppercase tracking-[0.15em] text-muted">
            Share of −20% capacity
          </span>
        </div>

        <div className="mt-4 overflow-hidden rounded-[20px] border border-line bg-card">
          <div className="hidden grid-cols-[1.2fr_0.6fr_1fr_0.6fr_1.2fr] gap-4 border-b border-line px-5 py-2.5 font-mono text-[9px] uppercase tracking-[0.15em] text-muted sm:grid">
            <span>Pool</span>
            <span>Type</span>
            <span className="text-right">Reserves</span>
            <span className="text-right">Fee</span>
            <span className="text-right">Share</span>
          </div>
          {report.poolTable.map((p) => (
            <div
              key={p.id}
              className="group grid grid-cols-[1fr_auto] items-center gap-4 border-b border-line/70 px-5 py-3.5 transition-colors duration-300 last:border-0 hover:bg-ink/[0.035] sm:grid-cols-[1.2fr_0.6fr_1fr_0.6fr_1.2fr]"
            >
              <span className="font-mono text-[12px] capitalize">{p.dex}</span>
              <span className="hidden font-mono text-[10px] uppercase text-muted sm:block">
                {p.clmm ? "CLMM" : "AMM"}
              </span>
              <span className="tnum text-right font-mono text-[12px]">
                {fmtUsd(p.reserveUsd)}
              </span>
              <span className="tnum hidden text-right font-mono text-[12px] text-muted sm:block">
                {(p.feeBps / 100).toFixed(2)}%
              </span>
              <span className="col-span-2 flex items-center justify-end gap-3 sm:col-span-1">
                <span className="h-1 w-16 overflow-hidden rounded-full bg-line/70 sm:w-24">
                  <span
                    className="block h-full rounded-full bg-ink"
                    style={{ width: `${Math.min(100, p.shareOfCapacity * 100)}%` }}
                  />
                </span>
                <span className="tnum w-10 text-right font-mono text-[11px]">
                  {fmtPct(p.shareOfCapacity, 0)}
                </span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <details className="mt-8 rounded-[18px] border border-line bg-card px-5 py-4 text-[13px] text-muted">
        <summary className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.15em] text-ink">
          Assumptions
        </summary>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          {report.assumptions.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}
