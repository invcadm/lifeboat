import Link from "next/link";
import { ExitStack } from "@/components/exit-stack";
import { Reveal } from "@/components/reveal";
import { SearchBox } from "@/components/search-box";
import { isFixtureMode } from "@/lib/coingecko";
import { fixtureTokens } from "@/lib/fixtures";
import { fmtPct, fmtUsd, shortMint } from "@/lib/format";
import { getBoard } from "@/lib/report";

export default function Home() {
  const board = getBoard().sort((a, b) => b.ecr - a.ecr);
  const ecrs = board.map((r) => r.ecr).sort((a, b) => a - b);
  const median = ecrs.length ? ecrs[Math.floor(ecrs.length / 2)] : 0;
  const totalMcap = board.reduce((s, r) => s + r.token.marketCapUsd, 0);
  const demo = isFixtureMode();

  const searchTokens = fixtureTokens.map((t) => ({
    mint: t.mint,
    symbol: t.symbol,
    name: t.name,
  }));

  const heroToken = board.find((r) => r.token.symbol === "DEMO") ?? board[0];
  const stackLayers = heroToken
    ? [
        { label: "Market cap", value: fmtUsd(heroToken.token.marketCapUsd) },
        {
          label: "Pool depth",
          value: fmtUsd(
            heroToken.token.pools.reduce((s, p) => s + p.quoteReserveUsd * 2, 0),
          ),
        },
        { label: "Exitable @ −20%", value: fmtUsd(heroToken.capacity.at20Pct) },
        { label: "What you keep", value: fmtPct(heroToken.ecr, 1) },
      ]
    : undefined;

  const ticker = board
    .map(
      (r) =>
        `${r.token.symbol} ${fmtUsd(r.capacity.at20Pct)} @ −20% · ${r.grade}`,
    )
    .join("  ✳  ");

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-ink">
        <div
          aria-hidden
          className="hairline pointer-events-none absolute inset-0 opacity-60"
          style={{
            maskImage: "linear-gradient(to bottom, black, transparent 78%)",
            WebkitMaskImage: "linear-gradient(to bottom, black, transparent 78%)",
          }}
        />
        <div className="relative mx-auto grid w-full max-w-[1400px] gap-10 px-5 pt-12 pb-0 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:pt-20">
          <span
            aria-hidden
            className="vertical-label absolute top-8 right-3 hidden font-mono text-[9px] uppercase tracking-[0.3em] text-muted xl:block"
          >
            01 / exit depth
          </span>
          <div className="pb-14 lg:col-span-7 lg:pb-20">
            <Reveal>
              <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                <span className="flex items-center gap-2 border border-ink px-2.5 py-1 text-ink">
                  <span className="size-1.5 bg-ink blink" />
                  Live on Solana
                </span>
                <span>Analytics · Long Tail 2026</span>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <h1 className="mt-6 text-[2.9rem] leading-[0.92] font-semibold tracking-[-0.055em] sm:text-7xl lg:text-[5.2rem]">
                Market cap is
                <br />
                a rumor.
              </h1>
              <p className="serif mt-1 text-[2.6rem] leading-[0.95] italic tracking-[-0.035em] sm:text-6xl lg:text-[4.4rem]">
                Exit capacity
                <br />
                is the truth.
              </p>
            </Reveal>

            <Reveal delay={160}>
              <p className="mt-6 max-w-[46ch] text-[15px] leading-relaxed text-muted">
                Lifeboat routes a hypothetical sale across every Solana pool a
                token trades in, then asks one question: how many dollars can
                actually leave before the price gives way?
              </p>
            </Reveal>

            <Reveal delay={240}>
              <div className="mt-8 max-w-xl">
                <SearchBox tokens={searchTokens} />
              </div>
              <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                <span>{demo ? "Demo dataset · no key needed" : "Live Coingecko data"}</span>
                <span className="hidden h-px w-6 bg-ink sm:block" />
                <span>Estimates, not quotes</span>
              </p>
            </Reveal>
          </div>

          <div className="relative lg:col-span-5">
            <Reveal delay={200} className="h-full">
              <div className="flex h-full flex-col justify-center">
                <ExitStack layers={stackLayers} />
                <p className="mt-2 text-center font-mono text-[9px] uppercase tracking-[0.18em] text-muted">
                  One token · every pool · one honest number
                </p>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Stat strip */}
        <div className="relative mx-auto w-full max-w-[1400px] border-t border-ink px-5 lg:px-8">
          <dl className="grid grid-cols-1 divide-y divide-ink sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="flex items-baseline justify-between gap-4 py-6 sm:block sm:pr-8">
              <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                Median exit capacity ratio
              </dt>
              <dd className="tnum font-mono text-3xl tracking-[-0.03em] sm:mt-2">
                {fmtPct(median, 1)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-6 sm:block sm:px-8">
              <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                Tokens on the board
              </dt>
              <dd className="tnum font-mono text-3xl tracking-[-0.03em] sm:mt-2">
                {String(board.length).padStart(2, "0")}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-6 sm:block sm:pl-8">
              <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                Combined market cap
              </dt>
              <dd className="tnum font-mono text-3xl tracking-[-0.03em] sm:mt-2">
                {fmtUsd(totalMcap)}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Ticker */}
      <div className="marquee overflow-hidden border-b border-ink bg-ink py-3 text-paper">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <span
              key={copy}
              aria-hidden={copy === 1}
              className="whitespace-nowrap pr-8 font-mono text-[11px] uppercase tracking-[0.16em]"
            >
              {ticker}
              {"  ✳  "}
            </span>
          ))}
        </div>
      </div>

      {/* Board */}
      <section className="mx-auto w-full max-w-[1400px] px-5 py-16 lg:px-8 lg:py-24">
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <Reveal>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted">
              02 / The board
            </p>
            <h2 className="mt-3 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
              Every token has an exit.
              <span className="serif italic"> Some are wider.</span>
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <p className="max-w-xs text-[13px] leading-relaxed text-muted">
              Sorted by Exit Capacity Ratio: the share of market cap that can
              leave before −20% impact. Higher is safer to hold.
            </p>
          </Reveal>
        </div>

        <div className="mt-10 border-t border-ink">
          <div className="hidden grid-cols-[auto_2fr_1fr_1fr_1fr_auto] gap-4 border-b border-ink py-3 font-mono text-[9px] uppercase tracking-[0.16em] text-muted md:grid">
            <span className="w-6">No.</span>
            <span>Token</span>
            <span className="text-right">Market cap</span>
            <span className="text-right">Exit @ −20%</span>
            <span className="text-right">ECR</span>
            <span className="w-8 text-right">G</span>
          </div>

          {board.map((r, i) => (
            <Reveal key={r.token.mint} delay={Math.min(i * 40, 240)}>
              <Link
                href={`/token/${r.token.mint}`}
                className="group grid grid-cols-[auto_1fr_auto_auto] items-center gap-4 border-b border-line px-1 py-4 transition-colors duration-500 hover:border-ink hover:bg-ink hover:text-paper md:grid-cols-[auto_2fr_1fr_1fr_1fr_auto] md:px-3"
              >
                <span className="tnum w-6 font-mono text-[10px] text-muted transition-colors group-hover:text-paper/40">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-base font-semibold tracking-[-0.01em]">
                      {r.token.symbol}
                    </span>
                    <span className="truncate text-[12px] text-muted transition-colors group-hover:text-paper/60">
                      {r.token.name}
                    </span>
                  </div>
                  <span className="mt-0.5 block font-mono text-[10px] text-muted/80 transition-colors group-hover:text-paper/40">
                    {shortMint(r.token.mint)}
                  </span>
                </div>

                <span className="tnum hidden text-right font-mono text-[12px] md:block">
                  {fmtUsd(r.token.marketCapUsd)}
                </span>
                <span className="tnum hidden text-right font-mono text-[12px] sm:block">
                  {fmtUsd(r.capacity.at20Pct)}
                </span>
                <span className="tnum text-right font-mono text-[12px] font-medium">
                  {fmtPct(r.ecr, 1)}
                </span>

                <span className="flex w-8 justify-end">
                  <span className="relative flex size-8 items-center justify-center overflow-hidden border border-ink font-mono text-[11px] font-semibold transition-colors duration-500 group-hover:border-paper">
                    <span className="transition-transform duration-500 group-hover:-translate-y-5">
                      {r.grade}
                    </span>
                    <span className="absolute inset-0 flex translate-y-5 items-center justify-center transition-transform duration-500 group-hover:translate-y-0">
                      ↗
                    </span>
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          <span className="flex items-center gap-2">
            <span className="size-1.5 bg-ink" />
            {demo ? "Demo dataset" : "Sample board · search any mint for live data"}
          </span>
          <Link
            href="/methodology"
            className="text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-ink"
          >
            How the numbers are made
          </Link>
        </div>
      </section>

      {/* Method */}
      <section className="relative overflow-hidden border-t border-ink bg-ink text-paper">
        <div
          aria-hidden
          className="serif pointer-events-none absolute -top-10 right-0 hidden text-[18rem] leading-none italic tracking-[-0.06em] text-transparent md:block"
          style={{ WebkitTextStroke: "1px rgba(245,244,239,0.16)" }}
        >
          exit
        </div>
        <div className="relative mx-auto w-full max-w-[1400px] px-5 py-16 lg:px-8 lg:py-24">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-paper/50">
            03 / Method
          </p>
          <h2 className="mt-3 max-w-2xl text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
            Three numbers between
            <span className="serif italic"> you and the exit.</span>
          </h2>

          <div className="mt-14 grid gap-10 border-t border-paper/20 pt-8 md:grid-cols-3 md:gap-8">
            {[
              {
                n: "01",
                title: "Pool depth",
                body: "Every Solana pool the token trades in, with its own reserves and fee. No single-pool fantasy.",
                code: "Q · T⁻¹ = spot",
              },
              {
                n: "02",
                title: "Optimal routing",
                body: "The sale is split so every pool ends at the same marginal price. That is the least painful exit.",
                code: "Δ' = √(Q·T·f/λ) − T",
              },
              {
                n: "03",
                title: "Capacity",
                body: "The largest USD amount whose average price stays inside your impact budget. One number you can repeat.",
                code: "ECR = cap@20% / mcap",
              },
            ].map((step) => (
              <Reveal key={step.n}>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] tracking-[0.18em] text-paper/50">
                      {step.n}
                    </span>
                    <span className="h-3 w-3 border border-paper/40" />
                  </div>
                  <h3 className="mt-6 text-xl font-semibold tracking-[-0.02em]">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-[34ch] text-[13px] leading-relaxed text-paper/60">
                    {step.body}
                  </p>
                  <p className="mt-6 border-t border-paper/20 pt-3 font-mono text-[11px] text-paper/70">
                    {step.code}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-[1400px] px-5 py-14 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              04 / Your turn
            </p>
            <p className="serif mt-3 text-3xl tracking-[-0.02em] sm:text-4xl">
              Check your own bags.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/wallet"
              className="group inline-flex h-11 items-center gap-3 rounded-full bg-ink pl-5 pr-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-paper transition-transform duration-300 active:scale-[0.98]"
            >
              Wallet exit check
              <span className="flex size-8 items-center justify-center rounded-full bg-paper/10 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-px">
                ↗
              </span>
            </Link>
            <Link
              href="/methodology"
              className="inline-flex h-11 items-center rounded-full border border-ink px-5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors duration-300 hover:bg-ink hover:text-paper"
            >
              Read the method
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
