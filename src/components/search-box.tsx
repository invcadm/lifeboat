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
      <div className="flex items-stretch gap-2">
        <input
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setHint(null);
          }}
          placeholder="Paste a Solana mint address or try DEMO"
          spellCheck={false}
          className="h-12 min-w-0 flex-1 rounded-md border border-line bg-card px-4 font-mono text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-ink"
        />
        <button
          type="submit"
          className="h-12 shrink-0 rounded-md bg-ink px-5 font-mono text-xs uppercase tracking-[0.12em] text-paper transition-opacity hover:opacity-85"
        >
          Check exit
        </button>
      </div>
      {hint ? <p className="mt-2 font-mono text-[11px] text-signal">{hint}</p> : null}
    </form>
  );
}
