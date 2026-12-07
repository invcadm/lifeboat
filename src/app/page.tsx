import Link from "next/link";
import { SearchBox } from "@/components/search-box";
import { GradeChip } from "@/components/grade-chip";
import { isFixtureMode } from "@/lib/coingecko";
import { fixtureTokens } from "@/lib/fixtures";
import { fmtPct, fmtUsd, shortMint } from "@/lib/format";
import { getBoard } from "@/lib/report";

export default function Home() {
  const board = getBoard().sort((a, b) => b.ecr - a.ecr);
  const ecrs = board.map((r) => r.ecr).sort((a, b) => a - b);
  const median = ecrs.length
    ? ecrs[Math.floor(ecrs.length / 2)]
    : 0;
  const totalMcap = board.reduce((s, r) => s + r.token.marketCapUsd, 0);
  const demo = isFixtureMode();

  const searchTokens = fixtureTokens.map((t) => ({
    mint: t.mint,
    symbol: t.symbol,
    name: t.name,
  }));

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden
          className="hairline pointer-events-none absolute inset-0 opacity-50"
          style={{
            maskImage: "linear-gradient(to bottom, black, transparent 85%)",
            WebkitMaskImage: "linear-gradient(to bottom, black, transparent 85%)",
          }}
        />
        <div className="relative mx-auto w-full max-w-6xl px-5 pt-14 pb-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
            Analytics track · Long Tail 2026
          </p>

          <div className="mt-5 grid gap-10 md:grid-cols-[1.5fr_1fr] md:items-end">
            <div>
              <h1 className="max-w-2xl text-[2.6rem] leading-[0.98] font-semibold tracking-[-0.04em] sm:text-6xl">
                Market cap is a rumor.
                <br />
                <span className="text-signal">Exit capacity</span> is the truth.
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted">
                Lifeboat routes a hypothetical sale across every Solana pool a token
                trades in, then asks one question: how many dollars can actually
                leave before the price gives way?
              </p>
            </div>

            <div className="rounded-xl bg-ink p-6 text-paper">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-paper/60">
                Median exit capacity ratio
              </p>
              <p className="tnum mt-2 font-mono text-5xl font-semibold tracking-[-0.04em]">
                {fmtPct(median, 1)}
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-paper/70">
                of market cap is exitable before −20% price impact, across the
                tokens on this board.
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-paper/15 pt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-paper/50">
                <span>{board.length} tokens</span>
                <span className="tnum">{fmtUsd(totalMcap)} mcap</span>
              </div>
            </div>
          </div>

          <div className="mt-9 max-w-xl">
            <SearchBox tokens={searchTokens} />
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 py-12">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-[-0.02em]">Exit board</h2>
            <p className="mt-1 text-[13px] text-muted">
              Sorted by Exit Capacity Ratio. Higher is safer to hold.
            </p>
          </div>
          {demo ? (
            <span className="rounded-full border border-line bg-card px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              Demo dataset
            </span>
          ) : null}
        </div>

        <div className="overflow-x-auto rounded-lg border border-line bg-card">
          <table className="w-full min-w-[720px] text-left">
            <thead>
              <tr className="border-b border-line font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                <th className="px-4 py-3 font-normal">Token</th>
                <th className="px-4 py-3 text-right font-normal">Market cap</th>
                <th className="px-4 py-3 text-right font-normal">Exit @ −20%</th>
                <th className="px-4 py-3 text-right font-normal">ECR</th>
                <th className="px-4 py-3 text-right font-normal">Crowd</th>
                <th className="px-4 py-3 text-right font-normal">Grade</th>
              </tr>
            </thead>
            <tbody>
              {board.map((r) => (
                <tr
                  key={r.token.mint}
                  className="group border-b border-line/70 last:border-0"
                >
                  <td className="px-4 py-3">
                    <Link href={`/token/${r.token.mint}`} className="block">
                      <span className="text-sm font-semibold group-hover:underline">
                        {r.token.symbol}
                      </span>
                      <span className="ml-2 text-[12px] text-muted">{r.token.name}</span>
                      <span className="mt-0.5 block font-mono text-[10px] text-muted/80">
                        {shortMint(r.token.mint)}
                      </span>
                    </Link>
                  </td>
                  <td className="tnum px-4 py-3 text-right font-mono text-[13px]">
                    {fmtUsd(r.token.marketCapUsd)}
                  </td>
                  <td className="tnum px-4 py-3 text-right font-mono text-[13px]">
                    {fmtUsd(r.capacity.at20Pct)}
                  </td>
                  <td className="tnum px-4 py-3 text-right font-mono text-[13px]">
                    {fmtPct(r.ecr, 1)}
                  </td>
                  <td className="tnum px-4 py-3 text-right font-mono text-[13px] text-muted">
                    {Number.isFinite(r.crowdedExit.squeeze)
                      ? `${r.crowdedExit.squeeze.toFixed(1)}×`
                      : "∞"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end">
                      <GradeChip grade={r.grade} size="sm" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.1em] text-muted">
          <Link href="/methodology" className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
            How the numbers are made
          </Link>
          <span>Estimates, not quotes. No financial advice.</span>
        </div>
      </section>
    </>
  );
}
