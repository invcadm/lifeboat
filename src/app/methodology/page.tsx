import Link from "next/link";

function Formula({ children }: { children: React.ReactNode }) {
  return (
    <pre className="mt-5 overflow-x-auto rounded-[16px] bg-ink px-5 py-4 font-mono text-[12px] leading-relaxed text-paper">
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
    <section id={id} className="scroll-mt-28 border-t border-line pt-8 first:border-0 first:pt-0">
      <div className="flex items-baseline gap-4">
        <span className="font-mono text-[10px] tracking-[0.14em] text-muted">{n}</span>
        <h2 className="text-xl font-semibold tracking-[-0.02em]">{title}</h2>
      </div>
      <div className="mt-3 space-y-3 text-[14px] leading-relaxed text-muted">{children}</div>
    </section>
  );
}

const sections = [
  ["01", "pool-math", "Pool math"],
  ["02", "routing", "Routing"],
  ["03", "capacity", "Capacity"],
  ["04", "crowded", "Crowding"],
  ["05", "clmm", "CLMM"],
  ["06", "limits", "Limits"],
] as const;

export default function MethodologyPage() {
  return (
    <div className="mx-auto w-full max-w-[1360px] px-5 py-12 lg:px-8 lg:py-16">
      <Link
        href="/"
        className="group inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.15em] text-muted transition-colors hover:text-ink"
      >
        <span className="transition-transform duration-500 group-hover:-translate-x-1">
          ←
        </span>
        Board
      </Link>

      <header className="mt-8 max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-[-0.045em] sm:text-6xl">
          How the number
          <span className="serif italic"> is made.</span>
        </h1>
      </header>

      <div className="mt-14 grid gap-16 lg:grid-cols-[190px_1fr] lg:gap-24">
        <aside className="hidden self-start lg:sticky lg:top-28 lg:block">
          <ul className="space-y-2.5">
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
          <p className="mt-10 border-t border-line pt-3 font-mono text-[9px] uppercase leading-relaxed tracking-[0.12em] text-muted">
            Data by CoinGecko
            <br />
            Built on Solana
          </p>
        </aside>

        <article className="max-w-[66ch] space-y-12">
          <Section id="pool-math" n="01" title="Pool math">
            <p>
              Each pool is constant product with token reserve{" "}
              <code className="font-mono text-ink">T</code>, quote reserve{" "}
              <code className="font-mono text-ink">Q</code> and fee{" "}
              <code className="font-mono text-ink">f</code>.
            </p>
            <Formula>{`Δ' = Δ · (1 − f)
out = Q · Δ' / (T + Δ')
impact = 1 − (out / Δ) / (Q / T)`}</Formula>
          </Section>

          <Section id="routing" n="02" title="Routing">
            <p>
              The sale splits so every pool ends at the same marginal price.
              Bisection on λ:
            </p>
            <Formula>{`Δ' = √(Q · T · f / λ) − T`}</Formula>
          </Section>

          <Section id="capacity" n="03" title="Capacity">
            <p>
              Capacity is the largest USD amount inside an impact budget. ECR
              compares it with market cap.
            </p>
            <Formula>{`ECR = capacity@−20% / market cap`}</Formula>
            <p>
              Grades: A ≥ 10% and crowd &lt; 0.5×, B ≥ 5%, C ≥ 2%, D ≥ 1%, else F.
            </p>
          </Section>

          <Section id="crowded" n="04" title="Crowding">
            <p>Insider queue versus available capacity. A heuristic, not a forecast.</p>
            <Formula>{`queue = top10% · mcap + your position
squeeze = queue / capacity@−20%`}</Formula>
          </Section>

          <Section id="clmm" n="05" title="CLMM">
            <p>
              Concentrated liquidity is approximated as constant product with a
              0.5×–1× depth range. Shown as uncertainty, never precision.
            </p>
          </Section>

          <Section id="limits" n="06" title="Limits">
            <ul className="list-disc space-y-2 pl-5">
              <li>Estimates, not quotes. No MEV, priority fees or cross-venue routing.</li>
              <li>Reserves are a snapshot; 50/50 USD split assumed when only total reserve is exposed.</li>
              <li>Holder concentration uses the top 40 holders on Solana.</li>
              <li>Not financial advice.</li>
            </ul>
          </Section>
        </article>
      </div>
    </div>
  );
}
