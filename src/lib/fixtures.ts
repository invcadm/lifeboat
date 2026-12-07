import type { PoolInput, TokenSummary } from "./types";

interface FixtureToken extends Omit<TokenSummary, "pools"> {
  pools: Array<{
    id: string;
    dex: string;
    reserveUsd: number;
    feeBps: number;
    clmm: boolean;
    volume24hUsd: number;
    createdAt: string;
  }>;
}

export const fixtureTokens: FixtureToken[] = [
  {
    mint: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU",
    symbol: "DEMO",
    name: "Demo Coin",
    priceUsd: 0.004,
    marketCapUsd: 40_000_000,
    fdvUsd: 44_000_000,
    top10HolderPct: 62,
    holderCount: 18_420,
    pools: [
      { id: "pool-demo-ray", dex: "Raydium", reserveUsd: 2_500_000, feeBps: 25, clmm: false, volume24hUsd: 1_400_000, createdAt: "2024-03-11T10:00:00Z" },
      { id: "pool-demo-orca", dex: "Orca", reserveUsd: 800_000, feeBps: 30, clmm: true, volume24hUsd: 620_000, createdAt: "2024-06-02T08:30:00Z" },
      { id: "pool-demo-meteora", dex: "Meteora", reserveUsd: 200_000, feeBps: 20, clmm: true, volume24hUsd: 180_000, createdAt: "2025-01-17T14:12:00Z" },
    ],
  },
  {
    mint: "9n4nBq7XaUfYc1w3mQe8Ld2kRz5vTp6HsJg4MoNicrE2",
    symbol: "SOLF",
    name: "SolFish",
    priceUsd: 1.2,
    marketCapUsd: 120_000_000,
    fdvUsd: 140_000_000,
    top10HolderPct: 35,
    holderCount: 92_100,
    pools: [
      { id: "pool-solf-ray", dex: "Raydium", reserveUsd: 6_000_000, feeBps: 25, clmm: false, volume24hUsd: 3_100_000, createdAt: "2024-01-05T09:00:00Z" },
      { id: "pool-solf-orca", dex: "Orca", reserveUsd: 2_000_000, feeBps: 30, clmm: true, volume24hUsd: 1_200_000, createdAt: "2024-08-19T11:45:00Z" },
    ],
  },
  {
    mint: "4kQmT8vWpL2nRc6YhJ1dF9sXbA3uZ7eGoN5iMqPwKtV2",
    symbol: "MOON",
    name: "MoonJeet",
    priceUsd: 0.00012,
    marketCapUsd: 8_000_000,
    fdvUsd: 8_000_000,
    top10HolderPct: 78,
    holderCount: 4_210,
    pools: [
      { id: "pool-moon-ray", dex: "Raydium", reserveUsd: 150_000, feeBps: 25, clmm: false, volume24hUsd: 96_000, createdAt: "2025-02-02T16:20:00Z" },
      { id: "pool-moon-meteora", dex: "Meteora", reserveUsd: 50_000, feeBps: 20, clmm: true, volume24hUsd: 41_000, createdAt: "2025-02-02T16:25:00Z" },
    ],
  },
  {
    mint: "Bq7Yd3Xw9Ln5Rf1Km8Tz4Vp6Hs2JcZGaUeWnQoMiKrD5",
    symbol: "PYTHX",
    name: "Oracle Cat",
    priceUsd: 0.45,
    marketCapUsd: 55_000_000,
    fdvUsd: 61_000_000,
    top10HolderPct: 22,
    holderCount: 31_500,
    pools: [
      { id: "pool-pythx-ray", dex: "Raydium", reserveUsd: 3_000_000, feeBps: 25, clmm: false, volume24hUsd: 1_800_000, createdAt: "2024-04-22T12:00:00Z" },
      { id: "pool-pythx-orca", dex: "Orca", reserveUsd: 1_500_000, feeBps: 30, clmm: true, volume24hUsd: 900_000, createdAt: "2024-09-10T10:10:00Z" },
      { id: "pool-pythx-meteora", dex: "Meteora", reserveUsd: 1_000_000, feeBps: 20, clmm: true, volume24hUsd: 640_000, createdAt: "2025-03-01T09:30:00Z" },
    ],
  },
  {
    mint: "Fz6Hk1Qw8Rn3Tv5Xc2Lm9Yb4Jd7SpZGaUeWiQoMKrN8",
    symbol: "RUGGY",
    name: "Ruggy McRugface",
    priceUsd: 0.0005,
    marketCapUsd: 2_000_000,
    fdvUsd: 2_000_000,
    top10HolderPct: 92,
    holderCount: 640,
    pools: [
      { id: "pool-rug-ray", dex: "Raydium", reserveUsd: 20_000, feeBps: 25, clmm: false, volume24hUsd: 14_000, createdAt: "2025-06-14T20:00:00Z" },
    ],
  },
  {
    mint: "Hk2Jd7Xq4Ln9Rf6Tz1Vp8Km3Yw5SbZGaUeQoNiMrC4",
    symbol: "STBL",
    name: "StableDawg",
    priceUsd: 1.0,
    marketCapUsd: 90_000_000,
    fdvUsd: 90_000_000,
    top10HolderPct: 15,
    holderCount: 55_300,
    pools: [
      { id: "pool-stbl-ray", dex: "Raydium", reserveUsd: 8_000_000, feeBps: 25, clmm: false, volume24hUsd: 12_000_000, createdAt: "2023-11-01T00:00:00Z" },
      { id: "pool-stbl-orca", dex: "Orca", reserveUsd: 4_000_000, feeBps: 30, clmm: true, volume24hUsd: 6_500_000, createdAt: "2024-02-15T00:00:00Z" },
      { id: "pool-stbl-meteora", dex: "Meteora", reserveUsd: 2_000_000, feeBps: 20, clmm: true, volume24hUsd: 3_200_000, createdAt: "2024-07-20T00:00:00Z" },
    ],
  },
  {
    mint: "Jw5Kd2Xq8Ln4Rf7TzZVp9Km6Yw1Sb3GaUeQoNiMrC7",
    symbol: "WIF2",
    name: "DogWifHat2",
    priceUsd: 0.02,
    marketCapUsd: 20_000_000,
    fdvUsd: 23_000_000,
    top10HolderPct: 55,
    holderCount: 12_800,
    pools: [
      { id: "pool-wif2-ray", dex: "Raydium", reserveUsd: 1_000_000, feeBps: 25, clmm: false, volume24hUsd: 740_000, createdAt: "2024-12-05T13:00:00Z" },
      { id: "pool-wif2-orca", dex: "Orca", reserveUsd: 300_000, feeBps: 30, clmm: true, volume24hUsd: 210_000, createdAt: "2025-01-09T09:00:00Z" },
    ],
  },
  {
    mint: "Lq8Md3Xw7Ln2Rf5Tz9Vp1Km4Yw6SbZGaUeQoNiMrC1",
    symbol: "TINY",
    name: "TinyCap",
    priceUsd: 0.00001,
    marketCapUsd: 500_000,
    fdvUsd: 500_000,
    top10HolderPct: 70,
    holderCount: 320,
    pools: [
      { id: "pool-tiny-ray", dex: "Raydium", reserveUsd: 30_000, feeBps: 25, clmm: false, volume24hUsd: 18_000, createdAt: "2025-05-05T05:05:05Z" },
    ],
  },
];

export function fixturePoolInputs(token: FixtureToken): PoolInput[] {
  return token.pools.map((p) => {
    const quoteReserveUsd = p.reserveUsd / 2; // 50/50 USD assumption, labeled in the UI
    return {
      id: p.id,
      dex: p.dex,
      clmm: p.clmm,
      quoteReserveUsd,
      tokenReserve: token.priceUsd > 0 ? quoteReserveUsd / token.priceUsd : 0,
      feeBps: p.feeBps,
      volume24hUsd: p.volume24hUsd,
      createdAt: p.createdAt,
    };
  });
}

export function fixtureTokenSummary(token: FixtureToken): TokenSummary {
  return { ...token, pools: fixturePoolInputs(token) };
}

export function findFixtureToken(query: string): FixtureToken | undefined {
  const q = query.trim().toLowerCase();
  return fixtureTokens.find(
    (t) => t.mint.toLowerCase() === q || t.symbol.toLowerCase() === q,
  );
}
