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
        <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
          Crowded exit
        </p>
        <p className="mt-4 text-[13px] leading-relaxed text-muted">
          Holder data unavailable. Gauge hidden rather than shown as safe.
        </p>
      </div>
    );
  }

  const finite = Number.isFinite(squeeze);
  const width = finite ? Math.min(100, squeeze * 50) : 100;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
          Crowded exit
        </p>
        <p className="tnum font-mono text-[13px]">
          {finite ? `${squeeze.toFixed(1)}×` : "∞"}
        </p>
      </div>

      <div className="relative mt-3 h-2 w-full overflow-hidden rounded-full bg-line/60">
        <div className="h-full rounded-full bg-ink" style={{ width: `${width}%` }} />
        <span className="absolute inset-y-0 left-1/2 w-px bg-paper" />
      </div>

      <p className="mt-5 text-[13px] leading-relaxed text-muted">
        Top-10 hold <span className="tnum text-ink">{fmtPct(top10Pct / 100, 0)}</span>{" "}
        · queue <span className="tnum text-ink">{fmtUsd(queueUsd)}</span> vs{" "}
        <span className="tnum text-ink">{fmtUsd(capacity20)}</span> capacity.
      </p>

      <p className="mt-3 text-[13px] font-medium">
        {!finite || squeeze > 2
          ? "Oversubscribed before you line up."
          : squeeze > 1
            ? "Tight. Large holders clear first."
            : "Room relative to concentration."}
      </p>
    </div>
  );
}
