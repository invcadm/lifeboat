export function fmtUsd(n: number, opts?: { compact?: boolean }): string {
  if (!Number.isFinite(n)) return "∞";
  if (opts?.compact === false) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(n);
  }
  const abs = Math.abs(n);
  if (abs >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  if (abs >= 1) return `$${n.toFixed(0)}`;
  return `$${n.toFixed(3)}`;
}

export function fmtPct(fraction: number, digits = 1): string {
  if (!Number.isFinite(fraction)) return "∞";
  return `${(fraction * 100).toFixed(digits)}%`;
}

export function fmtPrice(n: number): string {
  if (!Number.isFinite(n)) return "∞";
  if (n === 0) return "$0";
  if (Math.abs(n) < 0.01) return `$${n.toPrecision(4)}`;
  return `$${n.toLocaleString("en-US", { maximumFractionDigits: 4 })}`;
}

export function shortMint(mint: string, n = 4): string {
  if (mint.length <= n * 2 + 3) return mint;
  return `${mint.slice(0, n)}…${mint.slice(-n)}`;
}
