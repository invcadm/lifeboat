import Link from "next/link";
import { CountUp } from "@/components/count-up";
import { ExitStack } from "@/components/exit-stack";
import { FlowDiagram } from "@/components/flow-diagram";
import { HeroTitle } from "@/components/hero-title";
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
    .map((r) => `${r.token.symbol} ${fmtUsd(r.capacity.at20Pct)} · ${r.grade}`)
    .join("   ✳   ");

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="hairline pointer-events-none absolute inset-0 opacity-50"
          style={{
            maskImage: "radial-gradient(120% 80% at 50% 0%, black, transparent 72%)",
            WebkitMaskImage:
              "radial-gradient(120% 80% at 50% 0%, black, transparent 72%)",
          }}
        />
        <div className="relative mx-auto grid w-full max-w-[1360px] gap-12 px-5 pt-14 pb-16 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:pt-20">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                <span className="size-1.5 rounded-full bg-ink" />
                Long Tail 2026
              </p>
            </Reveal>

            <div data-sketch="Headline" className="mt-7">
              <HeroTitle
                className="text-[2.9rem] leading-[0.96] font-semibold tracking-[-0.045em] sm:text-6xl lg:text-[4.2rem]"
                lines={[
                  { text: "Market cap is a rumor." },
                  { text: "Exit capacity is the truth.", serif: true, italic: true },
                ]}
              />
            </div>

            <Reveal delay={180}>
              <p className="mt-7 max-w-[34ch] text-[15px] leading-relaxed text-muted">
                Every pool, every fee.
                <br />
                One number: what can leave before −20%.
              </p>
            </Reveal>

            <Reveal delay={240}>
              <div data-sketch="Search" className="mt-8 max-w-lg">
                <SearchBox tokens={searchTokens} />
              </div>
              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                {demo ? "Demo dataset" : "Live Coingecko data"} · ⌘K to search
              </p>
            </Reveal>
          </div>

          <div className="relative lg:col-span-5">
            <Reveal delay={180} className="h-full">
              <div
                data-sketch="Depth stack"
                className="flex h-full flex-col justify-center"
              >
                <ExitStack layers={stackLayers} />
              </div>
            </Reveal>
          </div>
        </div>

        {/* Stats */}
        <div className="relative mx-auto w-full max-w-[1360px] px-5 lg:px-8">
          <dl
            data-sketch="Stats"
            className="grid grid-cols-1 divide-y divide-line overflow-hidden rounded-[26px] border border-line bg-card sm:grid-cols-3 sm:divide-x sm:divide-y-0"
          >
            <div className="px-6 py-6 sm:py-7">
              <dt className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
                Median ECR
              </dt>
              <dd className="mt-2 font-mono text-[28px] tracking-[-0.02em]">
                <CountUp value={median} kind="pct" />
              </dd>
            </div>
            <div className="px-6 py-6 sm:py-7">
              <dt className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
                Tokens
              </dt>
              <dd className="mt-2 font-mono text-[28px] tracking-[-0.02em]">
                <CountUp value={board.length} kind="count" />
              </dd>
            </div>
            <div className="px-6 py-6 sm:py-7">
              <dt className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
                Market cap
              </dt>
              <dd className="mt-2 font-mono text-[28px] tracking-[-0.02em]">
                <CountUp value={totalMcap} kind="usd" />
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Ticker */}
      <div className="marquee mt-14 overflow-hidden border-y border-ink bg-ink py-2.5 text-paper">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <span
              key={copy}
              aria-hidden={copy === 1}
              className="whitespace-nowrap pr-8 font-mono text-[11px] uppercase tracking-[0.14em]"
            >
              {ticker}
              {"   ✳   "}
            </span>
          ))}
        </div>
      </div>

      {/* Board */}
      <section className="mx-auto w-full max-w-[1360px] px-5 py-24 lg:px-8 lg:py-32">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
              The board
            </h2>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              Higher ECR = safer to hold
            </p>
          </div>
        </Reveal>

        <div className="mt-8 overflow-hidden rounded-[26px] border border-line bg-card">
          <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 border-b border-line px-6 py-3 font-mono text-[9px] uppercase tracking-[0.15em] text-muted md:grid">
            <span>Token</span>
            <span className="text-right">Market cap</span>
            <span className="text-right">Exit @ −20%</span>
            <span className="text-right">ECR</span>
            <span className="w-12 text-right">Grade</span>
          </div>

          {board.map((r) => (
            <Link
              key={r.token.mint}
              href={`/token/${r.token.mint}`}
              className="group grid grid-cols-[1fr_auto_auto] items-center gap-4 border-b border-line/80 px-4 py-4 transition-colors duration-300 last:border-0 hover:bg-ink/[0.035] md:grid-cols-[2fr_1fr_1fr_1fr_auto] md:px-6"
            >
              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-[15px] font-semibold">{r.token.symbol}</span>
                  <span className="truncate text-[12px] text-muted">
                    {r.token.name}
                  </span>
                </div>
                <span className="mt-0.5 block font-mono text-[10px] text-muted/70">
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

              <span className="flex w-12 justify-end">
                <span
                  className={`inline-flex size-7 items-center justify-center rounded-full border border-ink font-mono text-[10px] font-semibold ${
                    r.grade === "A" || r.grade === "B"
                      ? "bg-ink text-paper"
                      : ""
                  }`}
                >
                  {r.grade}
                </span>
              </span>
            </Link>
          ))}
        </div>

        <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          {demo ? "Demo dataset" : "Sample board · search any mint"} ·{" "}
          <Link
            href="/methodology"
            className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink"
          >
            method
          </Link>
        </p>
      </section>

      {/* Method */}
      <section className="relative overflow-hidden bg-ink py-24 text-paper lg:py-32">
        <div
          aria-hidden
          className="crosshatch pointer-events-none absolute inset-0 opacity-20"
        />
        <div className="relative mx-auto w-full max-w-[1360px] px-5 lg:px-8">
          <Reveal>
            <h2 className="max-w-2xl text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
              Five pools in.
              <span className="serif italic"> One number out.</span>
            </h2>
          </Reveal>

          <div className="mt-16 grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-16">
            <Reveal>
              <div className="bezel-dark">
                <div className="bezel-dark-core px-3 py-5">
                  <FlowDiagram tone="dark" />
                </div>
              </div>
            </Reveal>

            <div className="divide-y divide-paper/15">
              {[
                ["01", "Pool depth", "Reserves and fees, per pool."],
                ["02", "Routing", "Split so every pool ends at one price."],
                ["03", "Capacity", "Largest sale inside your impact budget."],
              ].map(([n, title, body], i) => (
                <Reveal key={n} delay={i * 90}>
                  <div className="flex items-baseline gap-6 py-7">
                    <span className="font-mono text-[10px] tracking-[0.18em] text-paper/40">
                      {n}
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold tracking-[-0.01em]">
                        {title}
                      </h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-paper/55">
                        {body}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-[1360px] px-5 py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <p className="serif text-3xl tracking-[-0.01em] sm:text-4xl">
            Check your own bags.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/wallet"
              className="group inline-flex h-11 items-center gap-3 rounded-full bg-ink pl-5 pr-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-paper transition-transform duration-300 active:scale-[0.98]"
            >
              Wallet check
              <span className="flex size-8 items-center justify-center rounded-full bg-paper/10 transition-transform duration-500 group-hover:translate-x-0.5">
                ↗
              </span>
            </Link>
            <Link
              href="/methodology"
              className="inline-flex h-11 items-center rounded-full border border-ink px-5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors duration-300 hover:bg-ink hover:text-paper"
            >
              Method
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
