"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SearchBox({
  tokens,
}: {
  tokens: Array<{ mint: string; symbol: string; name: string }>;
}) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [hint, setHint] = useState<string | null>(null);

  function go(e: React.FormEvent) {
    e.preventDefault();
    const q = value.trim().toLowerCase();
    if (!q) return;
    const bySymbol = tokens.find(
      (t) => t.symbol.toLowerCase() === q || t.name.toLowerCase() === q,
    );
    if (bySymbol) {
      router.push(`/token/${bySymbol.mint}`);
      return;
    }
    if (value.trim().length >= 30) {
      router.push(`/token/${encodeURIComponent(value.trim())}`);
      return;
    }
    setHint("Paste a full mint, or a symbol from the board.");
  }

  return (
    <form onSubmit={go} className="w-full">
      <div className="flex items-center gap-1 rounded-full border border-line bg-card p-1 pl-5 transition-shadow duration-500 focus-within:border-ink focus-within:shadow-[0_16px_40px_-28px_rgba(11,11,10,0.6)]">
        <input
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setHint(null);
          }}
          placeholder="Mint address or DEMO"
          spellCheck={false}
          aria-label="Solana token mint or symbol"
          className="h-10 min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted/70"
        />
        <button
          type="submit"
          className="group flex h-10 shrink-0 items-center gap-2 rounded-full bg-ink px-4 font-mono text-[10px] uppercase tracking-[0.1em] text-paper transition-opacity duration-300 hover:opacity-85"
        >
          Check
          <span className="flex size-5 items-center justify-center rounded-full bg-paper/15 transition-transform duration-500 group-hover:translate-x-0.5">
            →
          </span>
        </button>
      </div>
      {hint ? (
        <p className="mt-2 pl-2 font-mono text-[10px] text-ink">{hint}</p>
      ) : null}
    </form>
  );
}
