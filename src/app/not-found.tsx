import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-20">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        404 · not found
      </p>
      <h1 className="mt-4 max-w-xl text-3xl font-semibold tracking-[-0.03em]">
        No exit data for that mint.
      </h1>
      <p className="mt-3 max-w-lg text-[15px] text-muted">
        In demo mode only the tokens on the Exit Board exist. Paste one of their
        mint addresses, or a symbol like DEMO.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-10 items-center rounded-md bg-ink px-4 font-mono text-xs uppercase tracking-[0.12em] text-paper"
      >
        Back to the board
      </Link>
    </section>
  );
}
