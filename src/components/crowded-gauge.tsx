import { fmtPct, fmtUsd } from "@/lib/format";

export function CrowdedGauge({
  squeeze,
  queueUsd,
  capacity20,
  top10Pct,
  known = true,
}: {
  squeeze: number;
  queueUsd: number;
  capacity20: number;
  top10Pct: number;
  known?: boolean;
}) {
  if (!known) {
    return (
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
            Crowded exit
          </p>
          <p className="tnum font-mono text-sm text-muted">–</p>
        </div>
        <p className="mt-4 text-[13px] leading-relaxed text-muted">
          Holder concentration was not returned by the data source, so this
          gauge is hidden instead of being shown as safe. Exit capacity above is
          unaffected.
        </p>
      </div>
    );
  }

  const finite = Number.isFinite(squeeze);
  const width = finite ? Math.min(100, squeeze * 50) : 100;
  const color =
    !finite || squeeze > 2
      ? "bg-signal"
      : squeeze > 1
        ? "bg-amber"
        : "bg-safe";

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
          Crowded exit
        </p>
        <p className="tnum font-mono text-sm">
          {finite ? `${squeeze.toFixed(2)}×` : "∞"}
        </p>
      </div>

      <div className="relative mt-3 h-2.5 w-full overflow-hidden rounded-full bg-line/70">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${width}%` }} />
        <div className="absolute inset-y-0 left-1/2 w-px bg-ink/60" title="Queue = capacity" />
      </div>
      <div className="mt-1 flex justify-between font-mono text-[10px] text-muted">
        <span>empty lane</span>
        <span>1× = oversubscribed</span>
      </div>

      <p className="mt-4 text-[13px] leading-relaxed text-muted">
        Top-10 holders own <span className="tnum text-ink">{fmtPct(top10Pct / 100, 0)}</span>{" "}
        of supply. Their exit queue is{" "}
        <span className="tnum text-ink">{fmtUsd(queueUsd)}</span> against{" "}
        <span className="tnum text-ink">{fmtUsd(capacity20)}</span> of capacity at −20%.
      </p>

      <p className="mt-3 text-[13px] font-medium">
        {!finite || squeeze > 2
          ? "The exit lane is oversubscribed before you line up."
          : squeeze > 1
            ? "The exit lane is tight. Large holders clear first."
            : "The exit lane has room relative to holder concentration."}
      </p>
    </div>
  );
}
