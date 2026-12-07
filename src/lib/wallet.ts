import { crowdedExit, gradeFor, simulateSale } from "./exit";
import { buildReport } from "./report";
import { fixtureTokenSummary, fixtureTokens } from "./fixtures";
import type { Grade, TokenSummary } from "./types";

export interface WalletHolding {
  mint: string;
  symbol: string;
  name: string;
  amount: number;
  priceUsd: number;
  valueUsd: number;
  /** USD received if the whole position is sold now, or null if not assessed. */
  exitUsd: number | null;
  impactPct: number | null;
  ecr: number | null;
  capacity20: number | null;
  grade: Grade | null;
  pools: number;
  assessed: boolean;
}

export interface WalletReport {
  owner: string;
  isDemo: boolean;
  solBalance: number;
  solValueUsd: number;
  holdings: WalletHolding[];
  /** Value of holdings too small or too opaque to assess. */
  unassessedValueUsd: number;
  unassessedCount: number;
  totalValueUsd: number;
  assessedValueUsd: number;
  totalExitUsd: number;
  /** Fraction lost selling everything now, over the assessed portion. */
  haircut: number;
  generatedAt: string;
}

const STABLE_MINTS = new Set([
  "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", // USDC
  "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB", // USDT
]);

export function assessHolding(token: TokenSummary, amount: number): WalletHolding {
  const valueUsd = amount * token.priceUsd;

  // Stables are cash for this purpose: their ECR is meaningless because deep
  // liquidity lives on CEXs and across thousands of pools we do not model.
  if (STABLE_MINTS.has(token.mint) || /^USD[CT]$/i.test(token.symbol)) {
    return {
      mint: token.mint,
      symbol: token.symbol,
      name: token.name,
      amount,
      priceUsd: token.priceUsd,
      valueUsd,
      exitUsd: valueUsd,
      impactPct: 0,
      ecr: null,
      capacity20: null,
      grade: "A",
      pools: token.pools.length,
      assessed: true,
    };
  }

  const report = buildReport(token);
  const sale = simulateSale(token.pools, amount);
  const crowd = crowdedExit(
    token.top10HolderPct,
    token.marketCapUsd,
    report.capacity.at20Pct,
    valueUsd,
  );
  return {
    mint: token.mint,
    symbol: token.symbol,
    name: token.name,
    amount,
    priceUsd: token.priceUsd,
    valueUsd,
    exitUsd: sale.usdOut,
    impactPct: sale.impact,
    ecr: report.ecr,
    capacity20: report.capacity.at20Pct,
    grade: gradeFor(report.ecr, crowd.squeeze),
    pools: token.pools.length,
    assessed: true,
  };
}

export function unassessedHolding(args: {
  mint: string;
  amount: number;
  priceUsd: number;
  symbol?: string;
}): WalletHolding {
  const valueUsd = args.amount * args.priceUsd;
  return {
    mint: args.mint,
    symbol: args.symbol ?? "TOKEN",
    name: "Not assessed",
    amount: args.amount,
    priceUsd: args.priceUsd,
    valueUsd,
    exitUsd: null,
    impactPct: null,
    ecr: null,
    capacity20: null,
    grade: null,
    pools: 0,
    assessed: false,
  };
}

export function summarizeWallet(args: {
  owner: string;
  isDemo: boolean;
  holdings: WalletHolding[];
  solBalance?: number;
  solValueUsd?: number;
}): WalletReport {
  const holdings = [...args.holdings].sort((a, b) => b.valueUsd - a.valueUsd);
  const solValueUsd = args.solValueUsd ?? 0;
  // A holding only counts as assessed when it has an exit value: anything
  // else would otherwise vanish from both the assessed and unassessed buckets.
  const isAssessed = (h: WalletHolding) => h.assessed && h.exitUsd !== null;
  const assessed = holdings.filter(isAssessed);
  const unassessed = holdings.filter((h) => !isAssessed(h));

  const assessedValueUsd =
    assessed.reduce((s, h) => s + h.valueUsd, 0) + solValueUsd;
  const totalExitUsd =
    assessed.reduce((s, h) => s + (h.exitUsd ?? 0), 0) + solValueUsd;
  const totalValueUsd =
    holdings.reduce((s, h) => s + h.valueUsd, 0) + solValueUsd;

  const rawHaircut =
    assessedValueUsd > 0 ? 1 - totalExitUsd / assessedValueUsd : 0;
  const haircut = Number.isFinite(rawHaircut)
    ? Math.min(1, Math.max(0, rawHaircut))
    : 0;

  return {
    owner: args.owner,
    isDemo: args.isDemo,
    solBalance: args.solBalance ?? 0,
    solValueUsd,
    holdings,
    unassessedValueUsd: unassessed.reduce((s, h) => s + h.valueUsd, 0),
    unassessedCount: unassessed.length,
    totalValueUsd,
    assessedValueUsd,
    totalExitUsd,
    haircut,
    generatedAt: new Date().toISOString(),
  };
}

const DEMO_POSITIONS: Array<{ symbol: string; amount: number }> = [
  { symbol: "DEMO", amount: 5_000_000 },
  { symbol: "SOLF", amount: 8_000 },
  { symbol: "STBL", amount: 6_000 },
  { symbol: "WIF2", amount: 200_000 },
  { symbol: "RUGGY", amount: 2_000_000 },
  { symbol: "TINY", amount: 20_000_000 },
];

export function buildDemoWallet(): WalletReport {
  const holdings = DEMO_POSITIONS.map((pos) => {
    const token = fixtureTokens.find((t) => t.symbol === pos.symbol);
    if (!token) throw new Error(`Demo token missing: ${pos.symbol}`);
    return assessHolding(fixtureTokenSummary(token), pos.amount);
  });
  return summarizeWallet({
    owner: "demo",
    isDemo: true,
    holdings,
    solBalance: 42.5,
    solValueUsd: 42.5 * 180,
  });
}
