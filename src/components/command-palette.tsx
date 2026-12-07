"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

interface Token {
  mint: string;
  symbol: string;
  name: string;
}

const MINT_RE = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [tokens, setTokens] = useState<Token[]>([]);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    fetch("/api/search")
      .then((r) => r.json())
      .then((data: Token[]) => {
        if (alive) setTokens(Array.isArray(data) ? data : []);
      })
      .catch(() => undefined);
    setQuery("");
    setCursor(0);
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      alive = false;
      cancelAnimationFrame(id);
    };
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tokens.slice(0, 6);
    return tokens
      .filter(
        (t) =>
          t.symbol.toLowerCase().includes(q) ||
          t.name.toLowerCase().includes(q) ||
          t.mint.toLowerCase().startsWith(q),
      )
      .slice(0, 6);
  }, [tokens, query]);

  const rawMint = query.trim();

  function go(mint: string) {
    setOpen(false);
    router.push(`/token/${encodeURIComponent(mint)}`);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open command palette"
        className="flex h-9 items-center gap-2 rounded-full px-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted transition-colors duration-300 hover:text-ink"
      >
        <span aria-hidden>⌕</span>
        <span className="hidden sm:inline">Search</span>
        <kbd className="hidden rounded-full border border-ink/25 px-1.5 py-0.5 text-[9px] sm:inline">
          ⌘K
        </kbd>
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search tokens"
      className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[14vh]"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={() => setOpen(false)}
        className="absolute inset-0 bg-ink/35 backdrop-blur-[2px]"
      />
      <div className="bezel relative w-full max-w-lg">
        <div className="bezel-core overflow-hidden">
          <div className="flex items-center gap-3 border-b border-ink px-4">
            <span aria-hidden className="font-mono text-sm text-muted">
              ⌕
            </span>
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCursor(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setCursor((c) => Math.min(c + 1, results.length - 1));
                }
                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setCursor((c) => Math.max(c - 1, 0));
                }
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (MINT_RE.test(rawMint)) go(rawMint);
                  else if (results[cursor]) go(results[cursor].mint);
                }
              }}
              placeholder="Search symbol, name, or paste a mint"
              spellCheck={false}
              className="h-12 min-w-0 flex-1 bg-transparent font-mono text-sm outline-none placeholder:text-muted/70"
            />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted hover:text-ink"
            >
              Esc
            </button>
          </div>

          <ul className="max-h-72 overflow-y-auto py-1">
            {MINT_RE.test(rawMint) ? (
              <li>
                <button
                  type="button"
                  onClick={() => go(rawMint)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-ink hover:text-paper"
                >
                  <span className="font-mono text-[12px]">
                    Check live exit for this mint
                  </span>
                  <span aria-hidden className="font-mono text-xs">
                    ↵
                  </span>
                </button>
              </li>
            ) : null}

            {results.map((t, i) => (
              <li key={t.mint}>
                <button
                  type="button"
                  onClick={() => go(t.mint)}
                  onMouseEnter={() => setCursor(i)}
                  className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors ${
                    i === cursor
                      ? "bg-ink text-paper"
                      : "hover:bg-ink/5"
                  }`}
                >
                  <span className="min-w-0">
                    <span className="font-mono text-[12px] font-semibold">
                      {t.symbol}
                    </span>
                    <span className="ml-2 truncate text-[12px] opacity-70">
                      {t.name}
                    </span>
                  </span>
                  <span className="font-mono text-[9px] opacity-50">
                    {t.mint.slice(0, 4)}…{t.mint.slice(-4)}
                  </span>
                </button>
              </li>
            ))}

            {!MINT_RE.test(rawMint) && results.length === 0 ? (
              <li className="px-4 py-6 text-center font-mono text-[11px] text-muted">
                No match. Paste a full Solana mint address instead.
              </li>
            ) : null}
          </ul>
        </div>
      </div>
    </div>
  );
}
