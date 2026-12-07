import Link from "next/link";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[70dvh] flex-col justify-center overflow-hidden px-5 py-20">
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span
          className="select-none font-mono text-[38vw] leading-none font-bold text-transparent sm:text-[26vw]"
          style={{ WebkitTextStroke: "1px var(--line)" }}
        >
          404
        </span>
      </div>
      <div className="relative mx-auto w-full max-w-[1400px]">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted">
          Lost at sea
        </p>
        <h1 className="mt-4 max-w-xl text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
          No exit data for
          <span className="serif italic"> that mint.</span>
        </h1>
        <p className="mt-4 max-w-md text-[14px] leading-relaxed text-muted">
          In demo mode only the tokens on the Exit Board exist. Paste one of
          their mint addresses, or a symbol like DEMO.
        </p>
        <Link
          href="/"
          className="group mt-8 inline-flex h-11 items-center gap-3 rounded-full bg-ink pl-5 pr-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-paper"
        >
          Back to the board
          <span className="flex size-8 items-center justify-center rounded-full bg-paper/10 transition-transform duration-500 group-hover:translate-x-0.5">
            →
          </span>
        </Link>
      </div>
    </section>
  );
}
