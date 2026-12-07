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
    setHint("Paste a full Solana mint address, or a symbol from the board.");
  }

  return (
    <form onSubmit={go} className="w-full">
      <div className="flex items-stretch border border-ink bg-card transition-shadow duration-500 focus-within:shadow-[6px_6px_0_var(--ink)]">
        <span
          aria-hidden
          className="hidden items-center pl-4 font-mono text-sm text-muted sm:flex"
        >
          ⌕
        </span>
        <input
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setHint(null);
          }}
          placeholder="Paste a Solana mint, or try DEMO"
          spellCheck={false}
          aria-label="Solana token mint or symbol"
          className="h-12 min-w-0 flex-1 bg-transparent px-4 font-mono text-sm outline-none placeholder:text-muted/70"
        />
        <button
          type="submit"
          className="group m-0 flex shrink-0 items-center gap-3 bg-ink px-4 font-mono text-[10px] uppercase tracking-[0.14em] text-paper transition-opacity duration-300 hover:opacity-85 sm:px-5"
        >
          Check exit
          <span className="flex size-6 items-center justify-center rounded-full bg-paper/10 transition-transform duration-500 group-hover:translate-x-0.5">
            →
          </span>
        </button>
      </div>
      {hint ? (
        <p className="mt-2 font-mono text-[10px] tracking-[0.08em] text-ink">
          {hint}
        </p>
      ) : null}
    </form>
  );
}
