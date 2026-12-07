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
      className="group inline-flex h-10 items-center gap-3 rounded-full border border-ink pl-4 pr-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors duration-500 hover:bg-ink hover:text-paper"
    >
      {copied ? "Copied" : "Share report"}
      <span className="flex size-7 items-center justify-center rounded-full bg-ink/5 transition-all duration-500 group-hover:bg-paper/15 group-hover:translate-x-0.5">
        {copied ? "✓" : "↗"}
      </span>
    </button>
  );
}
