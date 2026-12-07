"use client";

import { useState } from "react";

export function ShareButton({ url }: { url?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    const link = url ?? window.location.href;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      window.prompt("Copy this link", link);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex h-10 items-center gap-2 rounded-md border border-line bg-card px-4 font-mono text-xs uppercase tracking-[0.1em] transition-colors hover:border-ink"
    >
      {copied ? "Copied" : "Share report"}
      <span aria-hidden>{copied ? "✓" : "↗"}</span>
    </button>
  );
}
