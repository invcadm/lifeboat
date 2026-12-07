import Link from "next/link";

function Formula({ children }: { children: React.ReactNode }) {
  return (
    <pre className="mt-3 overflow-x-auto rounded-md border border-line bg-card px-4 py-3 font-mono text-[12px] leading-relaxed">
      {children}
    </pre>
  );
}

export default function MethodologyPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-12">
      <Link
        href="/"
        className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted transition-colors hover:text-ink"
      >
        ← Exit board
      </Link>

      <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        Methodology
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-[-0.035em]">
        How Lifeboat turns pools into an exit number.
      </h1>
      <p className="mt-4 text-[15px] leading-relaxed text-muted">
        A token&apos;s market cap is price × supply. It says nothing about how much
        cash the market will absorb at that price. Lifeboat simulates selling the
        token across every pool it trades in, with each pool&apos;s own reserves and
        fee, and measures the average price you actually receive.
      </p>

      <section className="mt-10">
        <h2 className="text-lg font-semibold tracking-[-0.02em]">1. Pool math</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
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
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold tracking-[-0.02em]">2. Multi-pool routing</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          The sale is split so every pool ends at the same marginal price, which
          minimises total impact. Solved by bisection on the marginal price λ:
        </p>
        <Formula>{`Δ' = sqrt(Q · T · f / λ) − T`}</Formula>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold tracking-[-0.02em]">3. Exit capacity & ECR</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          Capacity at an impact budget is the largest USD amount whose average
          price is still within the budget of spot. The Exit Capacity Ratio
          compares the −20% capacity with market cap:
        </p>
        <Formula>{`ECR = capacity@−20% / market cap`}</Formula>
        <p className="mt-3 text-[14px] leading-relaxed text-muted">
          ECR of 5% means only 5 cents of every dollar of market cap could leave
          before a 20% drawdown. Grades: A ≥ 10% and crowd &lt; 0.5×, B ≥ 5%,
          C ≥ 2%, D ≥ 1%, F below that or crowd &gt; 2×.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold tracking-[-0.02em]">4. Crowded exit</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          A heuristic for queueing, not a prediction: top-10 holders&apos; share of
          market cap plus your position, divided by −20% capacity. Above 1×, the
          exit lane is already oversubscribed by insiders.
        </p>
        <Formula>{`queue   = top10% · market cap + your position
squeeze = queue / capacity@−20%`}</Formula>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold tracking-[-0.02em]">
          5. Concentrated liquidity
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          CLMM pools are not constant product: liquidity is concentrated in a
          range. Lifeboat approximates each CLMM as constant product with a
          haircut on effective depth and shows the resulting ECR as a range
          (0.5× pessimistic to 1× optimistic). Treat ranges as uncertainty, not
          precision.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold tracking-[-0.02em]">
          6. Data sources
        </h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-muted">
          <li>
            Coingecko onchain: token metadata, pools and reserves, pool OHLCV,
            top holders, holder history, megafilter.
          </li>
          <li>Solana RPC: wallet token balances for the personal view.</li>
          <li>CoinGecko Pro API for reference prices and market context.</li>
        </ul>
        <p className="mt-3 text-[14px] leading-relaxed text-muted">
          Attribution: <span className="text-ink">Data by CoinGecko</span>. Built on
          Solana.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold tracking-[-0.02em]">7. Limits</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-muted">
          <li>Estimates, not executable quotes. No MEV, priority fees or cross-venue routing.</li>
          <li>Reserves are a snapshot; historical depth is inferred, not observed.</li>
          <li>50/50 USD reserve split is assumed when the API exposes only total reserve.</li>
          <li>Holder concentration uses the top 40 holders on Solana (Coingecko cap).</li>
          <li>Not financial advice.</li>
        </ul>
      </section>
    </div>
  );
}
