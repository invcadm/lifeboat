import Link from "next/link";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[68dvh] flex-col justify-center overflow-hidden px-5 py-24">
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span
          className="select-none font-mono text-[38vw] leading-none font-medium text-transparent sm:text-[24vw]"
          style={{ WebkitTextStroke: "1px var(--line)" }}
        >
          404
        </span>
      </div>
      <div className="relative mx-auto w-full max-w-[1360px]">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
          Not found
        </p>
        <h1 className="mt-4 max-w-lg text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
          No exit data for
          <span className="serif italic"> that mint.</span>
        </h1>
        <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-muted">
          Try a mint from the board, or a symbol like DEMO.
        </p>
        <Link
          href="/"
          className="group mt-8 inline-flex h-11 items-center gap-3 rounded-full bg-ink pl-5 pr-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-paper"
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
