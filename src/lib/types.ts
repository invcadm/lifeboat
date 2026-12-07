export interface PoolInput {
  id: string;
  dex: string;
  clmm: boolean;
  /** Quote-side (USD) reserve of the pool. */
  quoteReserveUsd: number;
  /** Token-side reserve in token units. */
  tokenReserve: number;
  /** Swap fee in basis points, e.g. 30 = 0.3%. */
  feeBps: number;
  volume24hUsd?: number;
  createdAt?: string;
}

export interface SalePoint {
  tokensIn: number;
  usdOut: number;
  avgPrice: number;
  /** Fraction, 0.2 = 20% below spot. */
  impact: number;
}

export interface PoolAllocation {
  poolId: string;
  tokensIn: number;
  usdOut: number;
}

export interface TokenSummary {
  mint: string;
  symbol: string;
  name: string;
  priceUsd: number;
  marketCapUsd: number;
  fdvUsd: number;
  top10HolderPct: number;
  /** False when the data source did not return holder concentration. */
  top10HolderKnown?: boolean;
  pools: PoolInput[];
  holderCount?: number;
  imageUrl?: string;
}

export type Grade = "A" | "B" | "C" | "D" | "F";

export interface ExitReport {
  token: TokenSummary;
  spotPriceUsd: number;
  capacity: {
    at5Pct: number;
    at10Pct: number;
    at20Pct: number;
    at35Pct: number;
    at20PctPessimistic: number;
    at20PctOptimistic: number;
  };
  ecr: number;
  ecrRange: [number, number];
  crowdedExit: {
    top10HolderPct: number;
    top10Known: boolean;
    queueUsd: number;
    squeeze: number;
  };
  grade: Grade;
  curve: Array<{ usdOut: number; impactPct: number; avgPriceUsd: number }>;
  poolTable: Array<{
    id: string;
    dex: string;
    reserveUsd: number;
    feeBps: number;
    clmm: boolean;
    shareOfCapacity: number;
  }>;
  generatedAt: string;
  assumptions: string[];
}
