import type {
  ExitReport,
  Grade,
  PoolAllocation,
  PoolInput,
  SalePoint,
} from "./types";

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/** A pool contributes price only if both reserves are real, positive numbers. */
function usable(pool: PoolInput): boolean {
  return (
    Number.isFinite(pool.quoteReserveUsd) &&
    pool.quoteReserveUsd > 0 &&
    Number.isFinite(pool.tokenReserve) &&
    pool.tokenReserve > 0
  );
}

export function spotPrice(pool: PoolInput): number {
  return usable(pool) ? pool.quoteReserveUsd / pool.tokenReserve : 0;
}

/** Liquidity-weighted spot price across pools. */
export function portfolioSpotPrice(pools: PoolInput[]): number {
  const live = pools.filter(usable);
  const q = sum(live.map((p) => p.quoteReserveUsd));
  const t = sum(live.map((p) => p.tokenReserve));
  return t > 0 ? q / t : 0;
}

function feeFactor(pool: PoolInput): number {
  // Fees are a fraction in [0, 1]: a negative or >100% fee is nonsense and
  // must not reward the seller or produce NaN.
  if (!Number.isFinite(pool.feeBps)) return 0;
  return Math.min(1, Math.max(0, 1 - pool.feeBps / 10_000));
}

/** USD out for an effective (post-fee) token amount added to a pool. */
function outForEffectiveIn(pool: PoolInput, dp: number): number {
  const { quoteReserveUsd: Q, tokenReserve: T } = pool;
  if (!(Q > 0) || !(T > 0) || !(dp > 0)) return 0;
  if (!Number.isFinite(dp)) return Q;
  return (Q * dp) / (T + dp);
}

/**
 * For a target marginal price lambda, the optimal (equal-marginal) token
 * amount sold into one constant-product pool.
 */
function deltaPrimeForMarginal(pool: PoolInput, lambda: number): number {
  const { quoteReserveUsd: Q, tokenReserve: T } = pool;
  const f = feeFactor(pool);
  if (Q <= 0 || T <= 0 || f <= 0 || lambda <= 0) return 0;
  const inner = (Q * T * f) / lambda;
  if (!Number.isFinite(inner) || inner <= 0) return 0;
  return Math.max(0, Math.sqrt(inner) - T);
}

/**
 * Greedy-optimal allocation of a token sale across pools: every pool ends at
 * the same marginal price. Solved by bisection on lambda in log space.
 */
export function allocateTokens(
  pools: PoolInput[],
  totalTokens: number,
): PoolAllocation[] {
  if (pools.length === 0 || !Number.isFinite(totalTokens) || totalTokens <= 0) {
    return [];
  }

  const totalAt = (lambda: number) =>
    sum(
      pools.map(
        (p) => deltaPrimeForMarginal(p, lambda) / Math.max(feeFactor(p), 1e-9),
      ),
    );

  let lo = 1e-18;
  let hi = 1e18;
  for (let i = 0; i < 120; i++) {
    const mid = Math.sqrt(lo * hi);
    if (totalAt(mid) > totalTokens) lo = mid;
    else hi = mid;
  }
  const lambda = Math.sqrt(lo * hi);

  const raw = pools.map((p) => {
    const f = feeFactor(p);
    const dp = deltaPrimeForMarginal(p, lambda);
    const tokensIn = dp / Math.max(f, 1e-9);
    return { pool: p, tokensIn, usdOut: outForEffectiveIn(p, dp) };
  });

  // Normalize tiny bisection drift so the allocation exactly matches the sale.
  // Distribute proportionally (never scale USD out directly: for huge sales the
  // bisection saturates and linear scaling would pay out more than the pool holds).
  const got = sum(raw.map((a) => a.tokensIn));
  return raw.map(({ pool: p, tokensIn }) => {
    const finalTokens = got > 0 ? (tokensIn / got) * totalTokens : 0;
    const dp = finalTokens * feeFactor(p);
    return {
      poolId: p.id,
      tokensIn: finalTokens,
      usdOut: outForEffectiveIn(p, dp),
    };
  });
}

export function simulateSale(pools: PoolInput[], totalTokens: number): SalePoint {
  const spot = portfolioSpotPrice(pools);
  // `!(spot > 0)` also rejects NaN.
  if (
    !Number.isFinite(totalTokens) ||
    totalTokens <= 0 ||
    pools.length === 0 ||
    !(spot > 0)
  ) {
    return { tokensIn: 0, usdOut: 0, avgPrice: 0, impact: 0 };
  }
  const alloc = allocateTokens(pools, totalTokens);
  const usdOut = sum(alloc.map((a) => a.usdOut));
  const avgPrice = usdOut / totalTokens;
  const impact = Math.max(0, 1 - avgPrice / spot);
  return { tokensIn: totalTokens, usdOut, avgPrice, impact };
}

/** Largest sale before the average price falls impactFrac below spot. */
export function capacityPointAtImpact(
  pools: PoolInput[],
  impactFrac: number,
): SalePoint {
  // `!(impactFrac > 0)` also rejects NaN.
  if (pools.length === 0 || !(impactFrac > 0)) {
    return { tokensIn: 0, usdOut: 0, avgPrice: 0, impact: 0 };
  }

  let hi = 1;
  while (hi < 1e18 && simulateSale(pools, hi).impact < impactFrac) hi *= 2;

  let lo = 0;
  for (let i = 0; i < 90; i++) {
    const mid = (lo + hi) / 2;
    if (simulateSale(pools, mid).impact <= impactFrac) lo = mid;
    else hi = mid;
  }
  return simulateSale(pools, lo);
}

/** Largest USD amount exitable before the average price falls impactFrac below spot. */
export function capacityAtImpact(pools: PoolInput[], impactFrac: number): number {
  return capacityPointAtImpact(pools, impactFrac).usdOut;
}

export function withQuoteScale(pools: PoolInput[], factor: number): PoolInput[] {
  const f = Number.isFinite(factor) ? Math.max(0, factor) : 0;
  // Scale DEPTH, not price: both reserves move together so spot is unchanged
  // and the pessimistic case always has less capacity than the optimistic one.
  return pools.map((p) =>
    p.clmm
      ? {
          ...p,
          quoteReserveUsd: p.quoteReserveUsd * f,
          tokenReserve: p.tokenReserve * f,
        }
      : p,
  );
}

export function ecr(capacity20: number, marketCap: number): number {
  return marketCap > 0 ? capacity20 / marketCap : 0;
}

/**
 * Crowded-exit pressure: how many times over the top-10 queue is versus the
 * 20%-impact capacity.
 *
 * NOTE: `squeeze` is `Infinity` when `capacity20` is 0 (nothing can exit).
 * That is correct in memory but `JSON.stringify` turns it into `null`, so any
 * JSON boundary must map it explicitly (the receipt snapshot uses -1).
 */
export function crowdedExit(
  top10HolderPct: number,
  marketCap: number,
  capacity20: number,
  yourPositionUsd = 0,
) {
  const queueUsd = (top10HolderPct / 100) * marketCap + yourPositionUsd;
  const squeeze = capacity20 > 0 ? queueUsd / capacity20 : Infinity;
  return { top10HolderPct, queueUsd, squeeze };
}

export function gradeFor(ecrValue: number, squeeze: number): Grade {
  if (squeeze > 2 || ecrValue < 0.01) return "F";
  if (ecrValue >= 0.1 && squeeze < 0.5) return "A";
  if (ecrValue >= 0.05) return "B";
  if (ecrValue >= 0.02) return "C";
  if (ecrValue >= 0.01) return "D";
  return "F";
}

export function buildCurve(pools: PoolInput[], points = 40) {
  // Without a usable spot price every simulated sale reports zero impact and
  // the curve would be a misleading flat line of zeros.
  if (pools.length === 0 || !(portfolioSpotPrice(pools) > 0) || !(points > 0)) {
    return [];
  }
  let hi = 1;
  while (hi < 1e18 && simulateSale(pools, hi).impact < 0.35) hi *= 2;
  let lo = 0;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (simulateSale(pools, mid).impact <= 0.35) lo = mid;
    else hi = mid;
  }
  const maxTokens = lo;
  const out: ExitReport["curve"] = [];
  for (let i = 1; i <= points; i++) {
    const s = simulateSale(pools, (maxTokens * i) / points);
    out.push({
      usdOut: Math.round(s.usdOut),
      impactPct: +(s.impact * 100).toFixed(2),
      avgPriceUsd: s.avgPrice,
    });
  }
  return out;
}
