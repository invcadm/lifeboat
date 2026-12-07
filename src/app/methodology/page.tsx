import Link from "next/link";

function Formula({ children }: { children: React.ReactNode }) {
  return (
    <pre className="mt-5 overflow-x-auto border border-ink bg-ink px-5 py-4 font-mono text-[12px] leading-relaxed text-paper">
      {children}
    </pre>
  );
}

function Section({
  id,
  n,
  title,
  children,
}: {
  id: string;
  n: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mt-14 scroll-mt-24 border-t border-ink pt-6 first:mt-0 first:border-t-0 first:pt-0">
      <div className="flex items-baseline gap-4">
        <span className="font-mono text-[10px] tracking-[0.16em] text-muted">{n}</span>
        <h2 className="text-2xl font-semibold tracking-[-0.03em]">{title}</h2>
      </div>
      <div className="mt-4 space-y-3 text-[14px] leading-relaxed text-muted">{children}</div>
    </section>
  );
}

const sections = [
  ["01", "pool-math", "Pool math"],
  ["02", "routing", "Multi-pool routing"],
  ["03", "capacity", "Capacity & ECR"],
  ["04", "crowded", "Crowded exit"],
  ["05", "clmm", "Concentrated liquidity"],
  ["06", "data", "Data sources"],
  ["07", "limits", "Limits"],
] as const;

export default function MethodologyPage() {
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

      <header className="mt-8 grid gap-6 border-b border-ink pb-10 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted">
            Methodology
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-[-0.045em] sm:text-6xl">
            How Lifeboat turns pools into
            <span className="serif italic"> an exit number.</span>
          </h1>
        </div>
        <p className="max-w-xs text-[13px] leading-relaxed text-muted">
          Every figure on the site comes from this pipeline. No vibes, no
          black box: formulas, assumptions and failure modes are below.
        </p>
      </header>

      <div className="mt-12 grid gap-14 lg:grid-cols-[200px_1fr] lg:gap-20">
        <aside className="hidden self-start lg:sticky lg:top-24 lg:block">
          <p className="border-t border-ink pt-3 font-mono text-[9px] uppercase tracking-[0.2em] text-muted">
            Index
          </p>
          <ul className="mt-4 space-y-2.5">
            {sections.map(([n, id, title]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="group flex items-baseline gap-3 font-mono text-[10px] uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
                >
                  <span className="text-[9px]">{n}</span>
                  <span className="border-b border-transparent pb-0.5 transition-colors group-hover:border-ink">
                    {title}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-10 border-t border-line pt-3 font-mono text-[9px] uppercase leading-relaxed tracking-[0.14em] text-muted">
            Data by CoinGecko
            <br />
            Built on Solana
          </p>
        </aside>

        <article className="max-w-[68ch]">
          <Section id="pool-math" n="01" title="Pool math">
            <p>
              A token&apos;s market cap is price × supply. It says nothing about
              how much cash the market will absorb at that price. Lifeboat
              simulates selling the token across every pool it trades in, with
              each pool&apos;s own reserves and fee, and measures the average
              price actually received.
            </p>
            <p>
              Each pool is treated as constant product with token reserve{" "}
              <code className="font-mono text-ink">T</code>, USD quote reserve{" "}
              <code className="font-mono text-ink">Q</code> and fee{" "}
              <code className="font-mono text-ink">f</code>. Selling{" "}
              <code className="font-mono text-ink">Δ</code> tokens:
            </p>
            <Formula>{`Δ' = Δ · (1 − f)
USD out = Q · Δ' / (T + Δ')
spot    = Q / T
avg     = USD out / Δ
impact  = 1 − avg / spot`}</Formula>
          </Section>

          <Section id="routing" n="02" title="Multi-pool routing">
            <p>
              The sale is split so every pool ends at the same marginal price,
              which minimises total impact. Solved by bisection on the marginal
              price λ:
            </p>
            <Formula>{`Δ' = √(Q · T · f / λ) − T`}</Formula>
            <p>
              More pools means more depth; a token with one thin pool is
              punished exactly as it should be.
            </p>
          </Section>

          <Section id="capacity" n="03" title="Capacity & ECR">
            <p>
              Capacity at an impact budget is the largest USD amount whose
              average price is still within that budget of spot. The Exit
              Capacity Ratio compares the −20% capacity with market cap:
            </p>
            <Formula>{`ECR = capacity@−20% / market cap`}</Formula>
            <p>
              ECR of 5% means only five cents of every dollar of market cap
              could leave before a 20% drawdown. Grades: A ≥ 10% and crowd &lt;
              0.5×, B ≥ 5%, C ≥ 2%, D ≥ 1%, F below that or crowd &gt; 2×.
            </p>
          </Section>

          <Section id="crowded" n="04" title="Crowded exit">
            <p>
              A heuristic for queueing, not a prediction: top-10 holders&apos;
              share of market cap plus your position, divided by −20% capacity.
              Above 1×, the exit lane is already oversubscribed by insiders.
              When holder data is unavailable the gauge is hidden, never shown
              as safe.
            </p>
            <Formula>{`queue   = top10% · market cap + your position
squeeze = queue / capacity@−20%`}</Formula>
          </Section>

          <Section id="clmm" n="05" title="Concentrated liquidity">
            <p>
              CLMM pools are not constant product: liquidity is concentrated in
              a range. Lifeboat approximates each CLMM as constant product with
              a haircut on effective depth and shows the resulting ECR as a
              range (0.5× pessimistic to 1× optimistic). Treat ranges as
              uncertainty, not precision.
            </p>
          </Section>

          <Section id="data" n="06" title="Data sources">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Coingecko onchain: token metadata, pools and reserves, pool
                OHLCV, top holders, holder history, megafilter.
              </li>
              <li>Solana RPC: wallet SOL balance; Coingecko for SPL balances.</li>
              <li>CoinGecko Pro API for reference prices and market context.</li>
            </ul>
            <p>
              Attribution: <span className="text-ink">Data by CoinGecko</span>.
              Built on Solana.
            </p>
          </Section>

          <Section id="limits" n="07" title="Limits">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Estimates, not executable quotes. No MEV, priority fees or
                cross-venue routing.
              </li>
              <li>
                Reserves are a snapshot; historical depth is inferred, not
                observed.
              </li>
              <li>
                50/50 USD reserve split is assumed when the API exposes only
                total reserve.
              </li>
              <li>
                Holder concentration uses the top 40 holders on Solana
                (Coingecko cap).
              </li>
              <li>Not financial advice.</li>
            </ul>
          </Section>
        </article>
      </div>
    </div>
  );
}
