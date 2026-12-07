"use client";

import { useState } from "react";

export function CopyLine({
  value,
  label = "GET",
}: {
  value: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      window.prompt("Copy this value", value);
    }
  }

  return (
    <div className="flex items-center justify-between gap-4 border border-ink bg-card px-3 py-2">
      <code className="min-w-0 truncate font-mono text-[10px]">
        <span className="mr-2 text-muted">{label}</span>
        {value}
      </code>
      <button
        type="button"
        onClick={copy}
        className="shrink-0 font-mono text-[9px] uppercase tracking-[0.14em] underline decoration-line underline-offset-4 transition-colors hover:decoration-ink"
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
